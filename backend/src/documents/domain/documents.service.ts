import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DocumentsRepository } from '../repository/documents.repository';
import { Document } from '../../entities/document.entity';

@Injectable()
export class DocumentsService {
  constructor(private readonly documentsRepository: DocumentsRepository) {}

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

  async updateDocument(id: string, userId: string, title: string): Promise<Document> {
    const document = await this.documentsRepository.findById(id);

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.owner_id !== userId) {
      throw new NotFoundException('Document not found');
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      throw new Error('Title cannot be empty');
    }

    const updated = await this.documentsRepository.update(id, {
      title: trimmedTitle,
    });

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
}
