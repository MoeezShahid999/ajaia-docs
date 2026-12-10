import { Controller } from '@nestjs/common';
import { SharingService } from '../domain/sharing.service';

@Controller('sharing')
export class SharingController {
  constructor(private readonly sharingService: SharingService) {}

  // TODO: Implement document sharing endpoints
  // - POST /sharing/documents/:documentId/share (share document with user)
  // - GET /sharing/documents/:documentId/shares (list all shares for a document)
  // - PUT /sharing/:shareId/permission (update share permission)
  // - DELETE /sharing/:shareId (revoke share access)
  // - GET /sharing/shared-with-me (get documents shared with current user)
}
