import { IsEmail, IsEnum, IsNotEmpty } from 'class-validator';
import { Permission } from '../../../entities/document-share.entity';

export class ShareDocumentDto {
  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Invalid email address' })
  email: string;

  @IsNotEmpty({ message: 'Permission is required' })
  @IsEnum(Permission, { message: 'Permission must be either viewer or editor' })
  permission: Permission;
}
