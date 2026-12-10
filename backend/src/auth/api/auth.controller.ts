import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from '../domain/auth.service';
import { DemoLoginDto } from './request/demo-login.dto';
import { AuthResponseDto } from './response/auth-response.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Demo login endpoint
   * POST /auth/demo-login
   * 
   * Authenticates a user by email only (no password required)
   * WARNING: This is for demo/development purposes only
   */
  @Post('demo-login')
  async demoLogin(@Body() demoLoginDto: DemoLoginDto): Promise<AuthResponseDto> {
    return this.authService.demoLogin(demoLoginDto.email);
  }
}
