import { NotFoundException } from '@nestjs/common';

export class UserNotFoundException extends NotFoundException {
  constructor(identifier?: string) {
    super(
      identifier
        ? `User with identifier ${identifier} not found`
        : 'User not found',
    );
  }
}
