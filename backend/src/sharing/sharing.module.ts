import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentShare } from '../entities/document-share.entity';
import { Document } from '../entities/document.entity';
import { User } from '../entities/user.entity';
import { SharingController } from './api/sharing.controller';
import { SharingService } from './domain/sharing.service';
import { SharingRepository } from './repository/sharing.repository';
import { DocumentsModule } from '../documents/documents.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DocumentShare, Document, User]),
    forwardRef(() => DocumentsModule),
    UsersModule,
  ],
  controllers: [SharingController],
  providers: [SharingService, SharingRepository],
  exports: [SharingService, SharingRepository],
})
export class SharingModule {}
