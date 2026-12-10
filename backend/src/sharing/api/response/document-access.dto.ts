export class DocumentAccessDto {
  id: string;
  name: string;
  email: string;
  permission: 'owner' | 'viewer' | 'editor';
  shared_at?: Date;
}
