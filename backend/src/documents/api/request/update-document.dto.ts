import { IsNotEmpty, IsString, MaxLength, IsOptional, IsObject } from 'class-validator';

export class UpdateDocumentDto {
  @IsOptional()
  @IsNotEmpty({ message: 'Title cannot be empty' })
  @IsString()
  @MaxLength(255, { message: 'Title must not exceed 255 characters' })
  title?: string;

  @IsOptional()
  @IsObject()
  content?: any;
}
