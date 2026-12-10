import { Injectable } from '@nestjs/common';
import { UsersRepository } from '../repository/users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  // TODO: Implement user business logic
  // - Find all users
  // - Find user by ID
  // - Find user by email
  // - Update user profile
  // - Delete user
  // - Get user statistics
}
