import { request } from './client';

export const uploadsApi = {
  upload: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ url: string }>('/admin/upload', { method: 'POST', form });
  },
};
