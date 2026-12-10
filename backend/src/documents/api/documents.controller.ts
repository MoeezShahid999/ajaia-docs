import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from '../domain/documents.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CreateDocumentDto } from './request/create-document.dto';
import { UpdateDocumentDto } from './request/update-document.dto';
import { DocumentResponseDto } from './response/document-response.dto';
import { SharingService } from '../../sharing/domain/sharing.service';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(
    private readonly documentsService: DocumentsService,
    @Inject(forwardRef(() => SharingService))
    private readonly sharingService: SharingService,
  ) {}

  @Get()
  async getUserDocuments(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<DocumentResponseDto[]> {
    const documents = await this.documentsService.getUserDocuments(user.id);
    return DocumentResponseDto.fromEntities(documents);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createDocument(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createDocumentDto: CreateDocumentDto,
  ): Promise<DocumentResponseDto> {
    const document = await this.documentsService.createDocument(
      user.id,
      createDocumentDto.title,
    );
    return DocumentResponseDto.fromEntity(document);
  }

  @Get('shared-with-me')
  async getSharedWithMeDocuments(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<any[]> {
    return this.sharingService.getSharedWithMeDocuments(user.id);
  }

  @Get(':id')
  async getDocumentById(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<any> {
    // Check permission
    const permission = await this.sharingService.getUserPermissionForDocument(
      id,
      user.id,
    );

    if (!permission) {
      throw new ForbiddenException('You do not have access to this document');
    }

    const document = await this.documentsService.getDocumentByIdWithoutAuth(id);
    
    return {
      ...DocumentResponseDto.fromEntity(document),
      permission,
    };
  }

  @Patch(':id')
  async updateDocument(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() updateDocumentDto: UpdateDocumentDto,
  ): Promise<DocumentResponseDto> {
    // Check permission
    const permission = await this.sharingService.getUserPermissionForDocument(
      id,
      user.id,
    );

    if (!permission) {
      throw new ForbiddenException('You do not have access to this document');
    }

    // Viewers cannot edit
    if (permission === 'viewer') {
      throw new ForbiddenException('You do not have permission to edit this document');
    }

    // Check if trying to update title
    if (updateDocumentDto.title !== undefined && permission !== 'owner') {
      throw new ForbiddenException('Only the document owner can change the title');
    }

    const document = await this.documentsService.updateDocumentWithPermission(
      id,
      user.id,
      permission === 'owner',
      updateDocumentDto.title,
      updateDocumentDto.content,
    );
    
    return DocumentResponseDto.fromEntity(document);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteDocument(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<void> {
    // Only owner can delete
    await this.documentsService.deleteDocument(id, user.id);
  }

  @Post('import')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
      },
      fileFilter: (req, file, callback) => {
        // Validate file extension
        const allowedExtensions = ['.txt', '.md', '.docx'];
        const extension = file.originalname.match(/\.[^/.]+$/);
        
        if (!extension || !allowedExtensions.includes(extension[0].toLowerCase())) {
          return callback(
            new BadRequestException(
              'Only .txt, .md, and .docx files are supported',
            ),
            false,
          );
        }
        
        callback(null, true);
      },
    }),
  )
  async importDocument(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file: any,
  ): Promise<DocumentResponseDto> {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const document = await this.documentsService.importDocument(user.id, file);
    return DocumentResponseDto.fromEntity(document);
  }
}
