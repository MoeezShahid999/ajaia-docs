import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentShare } from '../entities/document-share.entity';
import { SharingController } from './api/sharing.controller';
import { SharingService } from './domain/sharing.service';
import { SharingRepository } from './repository/sharing.repository';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentShare])],
  controllers: [SharingController],
  providers: [SharingService, SharingRepository],
  exports: [SharingService, SharingRepository],
})
export class SharingModule {}
