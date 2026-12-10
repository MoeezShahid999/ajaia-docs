import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { SharingService } from '../domain/sharing.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { ShareDocumentDto } from './request/share-document.dto';
import { UpdateShareDto } from './request/update-share.dto';
import { ShareResponseDto } from './response/share-response.dto';
import { DocumentAccessDto } from './response/document-access.dto';
import { DocumentsService } from '../../documents/domain/documents.service';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class SharingController {
  constructor(
    private readonly sharingService: SharingService,
    @Inject(forwardRef(() => DocumentsService))
    private readonly documentsService: DocumentsService,
  ) {}

  @Post(':id/shares')
  @HttpCode(HttpStatus.CREATED)
  async shareDocument(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') documentId: string,
    @Body() shareDocumentDto: ShareDocumentDto,
  ): Promise<ShareResponseDto> {
    const share = await this.sharingService.shareDocument(
      documentId,
      shareDocumentDto.email,
      shareDocumentDto.permission,
      user.id,
    );

    return ShareResponseDto.fromEntity(share);
  }

  @Get(':id/shares')
  async getDocumentShares(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') documentId: string,
  ): Promise<DocumentAccessDto[]> {
    // Get the document owner
    const document = await this.documentsService.getDocumentById(
      documentId,
      user.id,
    );

    // Get all shares
    const shares = await this.sharingService.getDocumentShares(
      documentId,
      user.id,
    );

    // Build response with owner + shares
    const accessList: DocumentAccessDto[] = [
      {
        id: document.owner_id,
        name: 'Owner', // We'll need to fetch owner details
        email: '', // We'll need to fetch owner details
        permission: 'owner',
      },
    ];

    shares.forEach((share) => {
      accessList.push({
        id: share.id, // Use share ID, not user ID
        name: share.user.name,
        email: share.user.email,
        permission: share.permission,
        shared_at: share.created_at,
      });
    });

    return accessList;
  }

  @Patch(':id/shares/:shareId')
  async updateSharePermission(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') documentId: string,
    @Param('shareId') shareId: string,
    @Body() updateShareDto: UpdateShareDto,
  ): Promise<ShareResponseDto> {
    const share = await this.sharingService.updateSharePermission(
      documentId,
      shareId,
      updateShareDto.permission,
      user.id,
    );

    return ShareResponseDto.fromEntity(share);
  }

  @Delete(':id/shares/:shareId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async revokeAccess(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') documentId: string,
    @Param('shareId') shareId: string,
  ): Promise<void> {
    await this.sharingService.revokeAccess(documentId, shareId, user.id);
  }
}

