import { UserResponseDto } from '../../../users/api/response/user-response.dto';

export class AuthResponseDto {
  accessToken: string;
  tokenType: string;
  user: UserResponseDto;

  constructor(accessToken: string, user: UserResponseDto) {
    this.accessToken = accessToken;
    this.tokenType = 'Bearer';
    this.user = user;
  }
}
