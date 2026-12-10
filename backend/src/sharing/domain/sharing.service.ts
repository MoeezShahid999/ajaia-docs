import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { SharingRepository } from '../repository/sharing.repository';
import { DocumentsService } from '../../documents/domain/documents.service';
import { UsersRepository } from '../../users/repository/users.repository';
import { DocumentShare, Permission } from '../../entities/document-share.entity';

@Injectable()
export class SharingService {
  constructor(
    private readonly sharingRepository: SharingRepository,
    private readonly documentsService: DocumentsService,
    private readonly usersRepository: UsersRepository,
  ) {}

  async shareDocument(
    documentId: string,
    recipientEmail: string,
    permission: Permission,
    ownerId: string,
  ): Promise<DocumentShare> {
    // Verify document exists and user is the owner
    const document = await this.documentsService.getDocumentById(
      documentId,
      ownerId,
    );

    // Find recipient by email
    const recipient = await this.usersRepository.findByEmail(recipientEmail);
    if (!recipient) {
      throw new NotFoundException(
        `User with email ${recipientEmail} not found`,
      );
    }

    // Don't allow sharing with self
    if (recipient.id === ownerId) {
      throw new BadRequestException('Cannot share document with yourself');
    }

    // Check if already shared
    const existingShare = await this.sharingRepository.findByDocumentAndUser(
      documentId,
      recipient.id,
    );

    if (existingShare) {
      throw new ConflictException(
        'Document is already shared with this user. Update the existing share instead.',
      );
    }

    // Create share
    return this.sharingRepository.create({
      document_id: documentId,
      user_id: recipient.id,
      shared_by_id: ownerId,
      permission,
    });
  }

  async getDocumentShares(
    documentId: string,
    userId: string,
  ): Promise<DocumentShare[]> {
    // Verify user is the owner
    await this.documentsService.getDocumentById(documentId, userId);

    return this.sharingRepository.findByDocument(documentId);
  }

  async updateSharePermission(
    documentId: string,
    shareId: string,
    permission: Permission,
    userId: string,
  ): Promise<DocumentShare> {
    // Verify document ownership
    await this.documentsService.getDocumentById(documentId, userId);

    // Get the share and verify it belongs to this document
    const share = await this.sharingRepository.findById(shareId);
    if (!share) {
      throw new NotFoundException('Share not found');
    }

    if (share.document_id !== documentId) {
      throw new BadRequestException('Share does not belong to this document');
    }

    const updated = await this.sharingRepository.updatePermission(
      shareId,
      permission,
    );

    if (!updated) {
      throw new NotFoundException('Share not found');
    }

    return updated;
  }

  async revokeAccess(
    documentId: string,
    shareId: string,
    userId: string,
  ): Promise<void> {
    // Verify document ownership
    await this.documentsService.getDocumentById(documentId, userId);

    // Get the share and verify it belongs to this document
    const share = await this.sharingRepository.findById(shareId);
    if (!share) {
      throw new NotFoundException('Share not found');
    }

    if (share.document_id !== documentId) {
      throw new BadRequestException('Share does not belong to this document');
    }

    await this.sharingRepository.delete(shareId);
  }

  async getSharedWithMeDocuments(userId: string): Promise<any[]> {
    const shares = await this.sharingRepository.findByUser(userId);

    return shares.map((share) => ({
      id: share.document.id,
      title: share.document.title,
      content: share.document.content,
      owner: {
        id: share.document.owner.id,
        name: share.document.owner.name,
        email: share.document.owner.email,
      },
      permission: share.permission,
      updated_at: share.document.updated_at,
      created_at: share.document.created_at,
    }));
  }

  async getUserPermissionForDocument(
    documentId: string,
    userId: string,
  ): Promise<Permission | 'owner' | null> {
    // Check if user is the owner
    try {
      await this.documentsService.getDocumentById(documentId, userId);
      return 'owner';
    } catch (error) {
      // Not the owner, check if shared
      const share = await this.sharingRepository.findByDocumentAndUser(
        documentId,
        userId,
      );

      return share ? share.permission : null;
    }
  }

  async canUserAccessDocument(
    documentId: string,
    userId: string,
  ): Promise<boolean> {
    const permission = await this.getUserPermissionForDocument(
      documentId,
      userId,
    );
    return permission !== null;
  }

  async canUserEditDocument(
    documentId: string,
    userId: string,
  ): Promise<boolean> {
    const permission = await this.getUserPermissionForDocument(
      documentId,
      userId,
    );
    return permission === 'owner' || permission === Permission.EDITOR;
  }
}
