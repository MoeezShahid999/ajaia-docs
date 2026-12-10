import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from '../../entities/document.entity';

@Injectable()
export class DocumentsRepository {
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
  ) {}

  // TODO: Implement document data access methods
  // - findAll(userId: string) - Get all documents for a user
  // - findById(id: string)
  // - findByOwner(ownerId: string)
  // - findSharedWithUser(userId: string)
  // - create(documentData)
  // - update(id: string, documentData)
  // - updateContent(id: string, content: any)
  // - delete(id: string)
}
