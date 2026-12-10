import { IsEnum, IsNotEmpty } from 'class-validator';
import { Permission } from '../../../entities/document-share.entity';

export class UpdateShareDto {
  @IsNotEmpty({ message: 'Permission is required' })
  @IsEnum(Permission, { message: 'Permission must be either viewer or editor' })
  permission: Permission;
}
