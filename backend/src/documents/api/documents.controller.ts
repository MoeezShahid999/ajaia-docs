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
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from '../domain/documents.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CreateDocumentDto } from './request/create-document.dto';
import { UpdateDocumentDto } from './request/update-document.dto';
import { DocumentResponseDto } from './response/document-response.dto';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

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

  @Get(':id')
  async getDocumentById(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<DocumentResponseDto> {
    const document = await this.documentsService.getDocumentById(id, user.id);
    return DocumentResponseDto.fromEntity(document);
  }

  @Patch(':id')
  async updateDocument(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() updateDocumentDto: UpdateDocumentDto,
  ): Promise<DocumentResponseDto> {
    const document = await this.documentsService.updateDocument(
      id,
      user.id,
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
