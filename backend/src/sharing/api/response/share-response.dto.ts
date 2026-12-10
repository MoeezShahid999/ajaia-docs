import { DocumentShare, Permission } from '../../../entities/document-share.entity';

export class ShareResponseDto {
  id: string;
  document_id: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  permission: Permission;
  created_at: Date;
  updated_at: Date;

  static fromEntity(share: DocumentShare): ShareResponseDto {
    if (!share.user) {
      throw new Error('DocumentShare entity must include user relation');
    }
    
    return {
      id: share.id,
      document_id: share.document_id,
      user: {
        id: share.user.id,
        name: share.user.name,
        email: share.user.email,
      },
      permission: share.permission,
      created_at: share.created_at,
      updated_at: share.updated_at,
    };
  }

  static fromEntities(shares: DocumentShare[]): ShareResponseDto[] {
    return shares.map((share) => this.fromEntity(share));
  }
}
