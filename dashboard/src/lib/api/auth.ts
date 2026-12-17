import type { Admin } from '@albayan/shared';
import { request } from './client';

export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; admin: Admin }>('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request<Admin>('/auth/me'),
  forgot: (email: string) =>
    request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: { email } }),
  reset: (token: string, password: string) =>
    request<{ message: string }>('/auth/reset-password', { method: 'POST', body: { token, password } }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } }),
};
