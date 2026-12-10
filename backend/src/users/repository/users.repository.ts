import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // TODO: Implement user data access methods
  // - findAll()
  // - findById(id: string)
  // - findByEmail(email: string)
  // - create(userData)
  // - update(id: string, userData)
  // - delete(id: string)
}
