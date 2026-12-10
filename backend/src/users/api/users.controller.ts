import { Controller } from '@nestjs/common';
import { UsersService } from '../domain/users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // TODO: Implement user endpoints
  // - GET /users (list all users)
  // - GET /users/:id (get user by id)
  // - GET /users/email/:email (get user by email)
  // - PUT /users/:id (update user)
  // - DELETE /users/:id (delete user)
}
