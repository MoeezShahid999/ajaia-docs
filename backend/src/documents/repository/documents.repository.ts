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

  async findByOwner(ownerId: string): Promise<Document[]> {
    return this.documentRepository.find({
      where: { owner_id: ownerId },
      order: { updated_at: 'DESC' },
    });
  }

  async findById(id: string): Promise<Document | null> {
    return this.documentRepository.findOne({ where: { id } });
  }

  async findByIdAndOwner(id: string, ownerId: string): Promise<Document | null> {
    return this.documentRepository.findOne({
      where: { id, owner_id: ownerId },
    });
  }

  async create(documentData: Partial<Document>): Promise<Document> {
    const document = this.documentRepository.create(documentData);
    return this.documentRepository.save(document);
  }

  async update(id: string, documentData: Partial<Document>): Promise<Document | null> {
    await this.documentRepository.update(id, documentData);
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.documentRepository.delete(id);
    return result.affected > 0;
  }
}
