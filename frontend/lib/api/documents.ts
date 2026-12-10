import { apiClient } from './client';

export interface DocumentItem {
  id: string;
  title: string;
  content: any;
  owner_id: string;
  created_at: string;
  updated_at: string;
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
};
