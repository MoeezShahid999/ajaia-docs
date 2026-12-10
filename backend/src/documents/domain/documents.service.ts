import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DocumentsRepository } from '../repository/documents.repository';
import { Document } from '../../entities/document.entity';
import { FileConverterService } from './file-converter.service';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly documentsRepository: DocumentsRepository,
    private readonly fileConverterService: FileConverterService,
  ) {}

  async getUserDocuments(userId: string): Promise<Document[]> {
    return this.documentsRepository.findByOwner(userId);
  }

  async getDocumentById(id: string, userId: string): Promise<Document> {
    const document = await this.documentsRepository.findById(id);
    
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.owner_id !== userId) {
      throw new NotFoundException('Document not found');
    }

    return document;
  }

  /**
   * Get document without ownership check - used by sharing service
   */
  async getDocumentByIdWithoutAuth(id: string): Promise<Document> {
    const document = await this.documentsRepository.findById(id);
    
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    return document;
  }

  async createDocument(userId: string, title?: string): Promise<Document> {
    const defaultTitle = title?.trim() || 'Untitled Document';
    
    // Initialize with empty TipTap JSON structure
    const emptyContent = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [],
        },
      ],
    };

    return this.documentsRepository.create({
      title: defaultTitle,
      content: emptyContent,
      owner_id: userId,
    });
  }

  async updateDocument(
    id: string,
    userId: string,
    title?: string,
    content?: any,
  ): Promise<Document> {
    const document = await this.documentsRepository.findById(id);

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.owner_id !== userId) {
      throw new NotFoundException('Document not found');
    }

    const updateData: Partial<Document> = {};

    if (title !== undefined) {
      const trimmedTitle = title.trim();
      if (!trimmedTitle) {
        throw new Error('Title cannot be empty');
      }
      updateData.title = trimmedTitle;
    }

    if (content !== undefined) {
      updateData.content = content;
    }

    if (Object.keys(updateData).length === 0) {
      return document;
    }

    const updated = await this.documentsRepository.update(id, updateData);

    if (!updated) {
      throw new NotFoundException('Document not found');
    }

    return updated;
  }

  /**
   * Update document with permission-based field restrictions
   * Used when user has shared access
   */
  async updateDocumentWithPermission(
    id: string,
    userId: string,
    isOwner: boolean,
    title?: string,
    content?: any,
  ): Promise<Document> {
    const document = await this.documentsRepository.findById(id);

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    const updateData: Partial<Document> = {};

    // Only owner can update title
    if (title !== undefined) {
      if (!isOwner) {
        throw new ForbiddenException('Only document owner can update the title');
      }
      const trimmedTitle = title.trim();
      if (!trimmedTitle) {
        throw new Error('Title cannot be empty');
      }
      updateData.title = trimmedTitle;
    }

    // Owner and editors can update content
    if (content !== undefined) {
      updateData.content = content;
    }

    if (Object.keys(updateData).length === 0) {
      return document;
    }

    const updated = await this.documentsRepository.update(id, updateData);

    if (!updated) {
      throw new NotFoundException('Document not found');
    }

    return updated;
  }

  async deleteDocument(id: string, userId: string): Promise<void> {
    const document = await this.documentsRepository.findByIdAndOwner(id, userId);

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    await this.documentsRepository.delete(id);
  }

  async importDocument(
    userId: string,
    file: any,
  ): Promise<Document> {
    // Validate the file
    this.fileConverterService.validateFile(file);

    // Extract title from filename
    const title = this.fileConverterService.sanitizeFilename(
      file.originalname,
    );

    // Convert file content to TipTap JSON
    const content = await this.fileConverterService.convertToTipTapJSON(
      file.buffer,
      file.originalname,
    );

    // Create the document
    return this.documentsRepository.create({
      title,
      content,
      owner_id: userId,
    });
  }
}

