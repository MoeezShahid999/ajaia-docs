import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthRepository } from '../repository/auth.repository';
import { JwtPayload } from './models/jwt-payload.model';
import { UserResponseDto } from '../../users/api/response/user-response.dto';
import { AuthResponseDto } from '../api/response/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Demo login - authenticate user by email only (no password required)
   * WARNING: This is for demo purposes only and should NOT be used in production
   */
  async demoLogin(email: string): Promise<AuthResponseDto> {
    // Find user by email
    const user = await this.authRepository.findUserByEmail(email);
    
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Generate JWT token
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    const accessToken = this.jwtService.sign(payload);

    // Return auth response
    const userDto = UserResponseDto.fromEntity(user);
    return new AuthResponseDto(accessToken, userDto);
  }
}
