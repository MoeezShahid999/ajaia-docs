import { apiClient } from './client';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  user: User;
}

export interface DemoLoginRequest {
  email: string;
}

export const authApi = {
  demoLogin: (data: DemoLoginRequest): Promise<AuthResponse> => {
    return apiClient.post<AuthResponse>('/auth/demo-login', data);
  },

  getCurrentUser: (token: string): Promise<User> => {
    return apiClient.get<User>('/users/me', token);
  },
};
