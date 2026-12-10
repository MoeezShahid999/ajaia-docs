import { NotFoundException } from '@nestjs/common';

export class DocumentNotFoundException extends NotFoundException {
  constructor(documentId?: string) {
    super(
      documentId
        ? `Document with ID ${documentId} not found`
        : 'Document not found',
    );
  }
}
