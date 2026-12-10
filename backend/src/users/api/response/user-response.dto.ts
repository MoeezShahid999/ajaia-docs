import { User } from '../../../entities/user.entity';

export class UserResponseDto {
  id: string;
  name: string;
  email: string;

  static fromEntity(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.name = user.name;
    dto.email = user.email;
    return dto;
  }
}
