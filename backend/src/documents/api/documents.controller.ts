import { Controller } from '@nestjs/common';
import { DocumentsService } from '../domain/documents.service';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  // TODO: Implement document endpoints
  // - POST /documents (create new document)
  // - GET /documents (list user's documents)
  // - GET /documents/:id (get document by id)
  // - PUT /documents/:id (update document)
  // - PATCH /documents/:id/content (update document content)
  // - DELETE /documents/:id (delete document)
  // - GET /documents/:id/collaborators (list document collaborators)
}
