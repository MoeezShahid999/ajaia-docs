import { apiClient } from './client';

export interface ShareDocumentRequest {
  email: string;
  permission: 'viewer' | 'editor';
}

export interface ShareResponse {
  id: string;
  document_id: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  permission: 'viewer' | 'editor';
  created_at: string;
  updated_at: string;
}

export interface DocumentAccessItem {
  id: string;
  name: string;
  email: string;
  permission: 'owner' | 'viewer' | 'editor';
  shared_at?: string;
}

export interface SharedDocument {
  id: string;
  title: string;
  content: any;
  owner: {
    id: string;
    name: string;
    email: string;
  };
  permission: 'viewer' | 'editor';
  updated_at: string;
  created_at: string;
}

export const sharingApi = {
  shareDocument: (
    documentId: string,
    data: ShareDocumentRequest,
    token: string,
  ): Promise<ShareResponse> => {
    return apiClient.post<ShareResponse>(`/documents/${documentId}/shares`, data, token);
  },

  getDocumentShares: (documentId: string, token: string): Promise<DocumentAccessItem[]> => {
    return apiClient.get<DocumentAccessItem[]>(`/documents/${documentId}/shares`, token);
  },

  updateSharePermission: (
    documentId: string,
    shareId: string,
    permission: 'viewer' | 'editor',
    token: string,
  ): Promise<ShareResponse> => {
    return apiClient.patch<ShareResponse>(
      `/documents/${documentId}/shares/${shareId}`,
      { permission },
      token,
    );
  },

  revokeAccess: (documentId: string, shareId: string, token: string): Promise<void> => {
    return apiClient.delete<void>(`/documents/${documentId}/shares/${shareId}`, token);
  },

  getSharedWithMe: (token: string): Promise<SharedDocument[]> => {
    return apiClient.get<SharedDocument[]>('/documents/shared-with-me', token);
  },
};
