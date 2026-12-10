import { Injectable } from '@nestjs/common';
import { AuthRepository } from '../repository/auth.repository';

@Injectable()
export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  // TODO: Implement authentication business logic
  // - User registration
  // - User login
  // - Token generation
  // - Token validation
  // - Password hashing
}
