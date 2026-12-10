import { Controller } from '@nestjs/common';
import { AuthService } from '../domain/auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // TODO: Implement authentication endpoints
  // - POST /auth/register
  // - POST /auth/login
  // - POST /auth/logout
  // - POST /auth/refresh
  // - GET /auth/me
}
