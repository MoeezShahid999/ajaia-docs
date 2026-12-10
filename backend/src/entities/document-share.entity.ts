import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index, Unique } from 'typeorm';
import { Document } from './document.entity';
import { User } from './user.entity';

export enum Permission {
  VIEWER = 'viewer',
  EDITOR = 'editor',
}

@Entity('document_shares')
@Unique(['document_id', 'user_id'])
export class DocumentShare {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  @Index('IDX_DOCUMENT_SHARE_DOCUMENT_ID')
  document_id: string;

  @ManyToOne(() => Document, (document) => document.shares, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'document_id' })
  document: Document;

  @Column({ type: 'uuid' })
  @Index('IDX_DOCUMENT_SHARE_USER_ID')
  user_id: string;

  @ManyToOne(() => User, (user) => user.shares, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'uuid' })
  shared_by_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shared_by_id' })
  shared_by: User;

  @Column({
    type: 'enum',
    enum: Permission,
    default: Permission.VIEWER,
  })
  permission: Permission;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
