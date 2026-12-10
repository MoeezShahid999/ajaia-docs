import { BadRequestException } from '@nestjs/common';

export class InvalidFileException extends BadRequestException {
  constructor(message: string = 'Invalid file provided') {
    super(message);
  }
}
