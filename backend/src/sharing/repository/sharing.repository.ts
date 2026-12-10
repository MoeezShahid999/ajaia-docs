import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentShare, Permission } from '../../entities/document-share.entity';

@Injectable()
export class SharingRepository {
  constructor(
    @InjectRepository(DocumentShare)
    private readonly shareRepository: Repository<DocumentShare>,
  ) {}

  async findById(id: string): Promise<DocumentShare | null> {
    return this.shareRepository.findOne({
      where: { id },
      relations: {
        user: true,
        document: true,
      },
    });
  }

  async findByDocument(documentId: string): Promise<DocumentShare[]> {
    return this.shareRepository.find({
      where: { document_id: documentId },
      relations: {
        user: true,
        shared_by: true,
      },
      order: { created_at: 'DESC' },
    });
  }

  async findByUser(userId: string): Promise<DocumentShare[]> {
    return this.shareRepository.find({
      where: { user_id: userId },
      relations: {
        document: {
          owner: true,
        },
      },
      order: { updated_at: 'DESC' },
    });
  }

  async findByDocumentAndUser(
    documentId: string,
    userId: string,
  ): Promise<DocumentShare | null> {
    return this.shareRepository.findOne({
      where: {
        document_id: documentId,
        user_id: userId,
      },
    });
  }

  async create(shareData: {
    document_id: string;
    user_id: string;
    shared_by_id: string;
    permission: Permission;
  }): Promise<DocumentShare> {
    const share = this.shareRepository.create(shareData);
    const saved = await this.shareRepository.save(share);
    
    // Reload with relations
    return this.findById(saved.id);
  }

  async updatePermission(
    id: string,
    permission: Permission,
  ): Promise<DocumentShare | null> {
    await this.shareRepository.update(id, { permission });
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.shareRepository.delete(id);
  }

  async deleteByDocumentAndUser(
    documentId: string,
    userId: string,
  ): Promise<void> {
    await this.shareRepository.delete({
      document_id: documentId,
      user_id: userId,
    });
  }
}
