import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Document } from '../entities/document.entity';
import { DocumentsController } from './api/documents.controller';
import { DocumentsService } from './domain/documents.service';
import { FileConverterService } from './domain/file-converter.service';
import { DocumentsRepository } from './repository/documents.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Document])],
  controllers: [DocumentsController],
  providers: [DocumentsService, FileConverterService, DocumentsRepository],
  exports: [DocumentsService, DocumentsRepository],
})
export class DocumentsModule {}
