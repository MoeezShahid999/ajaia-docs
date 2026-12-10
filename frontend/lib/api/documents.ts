import { apiClient } from './client';

export interface DocumentItem {
  id: string;
  title: string;
  content: any;
  owner_id: string;
  created_at: string;
  updated_at: string;
  permission?: 'owner' | 'viewer' | 'editor';
}

export interface CreateDocumentRequest {
  title?: string;
}

export interface UpdateDocumentRequest {
  title?: string;
  content?: any;
}

export const documentsApi = {
  getDocuments: (token: string): Promise<DocumentItem[]> => {
    return apiClient.get<DocumentItem[]>('/documents', token);
  },

  getDocument: (id: string, token: string): Promise<DocumentItem> => {
    return apiClient.get<DocumentItem>(`/documents/${id}`, token);
  },

  createDocument: (data: CreateDocumentRequest, token: string): Promise<DocumentItem> => {
    return apiClient.post<DocumentItem>('/documents', data, token);
  },

  updateDocument: (id: string, data: UpdateDocumentRequest, token: string): Promise<DocumentItem> => {
    return apiClient.patch<DocumentItem>(`/documents/${id}`, data, token);
  },

  deleteDocument: (id: string, token: string): Promise<void> => {
    return apiClient.delete<void>(`/documents/${id}`, token);
  },

  importDocument: async (file: File, token: string): Promise<DocumentItem> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/documents/import`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Import failed' }));
      throw {
        message: error.message || 'Import failed',
        statusCode: response.status,
      };
    }

    return response.json();
  },
};
