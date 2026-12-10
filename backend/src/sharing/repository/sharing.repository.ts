import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentShare } from '../../entities/document-share.entity';

@Injectable()
export class SharingRepository {
  constructor(
    @InjectRepository(DocumentShare)
    private readonly shareRepository: Repository<DocumentShare>,
  ) {}

  // TODO: Implement document sharing data access methods
  // - findByDocument(documentId: string)
  // - findByUser(userId: string)
  // - findByDocumentAndUser(documentId: string, userId: string)
  // - create(shareData)
  // - updatePermission(shareId: string, permission: Permission)
  // - delete(shareId: string)
  // - deleteByDocumentAndUser(documentId: string, userId: string)
}
