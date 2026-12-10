import { Injectable } from '@nestjs/common';
import { DocumentsRepository } from '../repository/documents.repository';

@Injectable()
export class DocumentsService {
  constructor(private readonly documentsRepository: DocumentsRepository) {}

  // TODO: Implement document business logic
  // - Create new document
  // - Get user's documents (owned + shared)
  // - Get document by ID with permission check
  // - Update document title/metadata
  // - Update document content (Tiptap JSON)
  // - Delete document (owner only)
  // - Check user permissions on document
  // - Get document collaborators
}
