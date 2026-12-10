import { Document } from '../../../entities/document.entity';

export class DocumentResponseDto {
  id: string;
  title: string;
  content: any;
  owner_id: string;
  created_at: Date;
  updated_at: Date;

  static fromEntity(document: Document): DocumentResponseDto {
    const dto = new DocumentResponseDto();
    dto.id = document.id;
    dto.title = document.title;
    dto.content = document.content;
    dto.owner_id = document.owner_id;
    dto.created_at = document.created_at;
    dto.updated_at = document.updated_at;
    return dto;
  }

  static fromEntities(documents: Document[]): DocumentResponseDto[] {
    return documents.map((doc) => DocumentResponseDto.fromEntity(doc));
  }
}
