import type { NewsletterSubscriber } from '@albayan/shared';
import { request } from './client';

export const newsletterApi = {
  newsletter: () => request<NewsletterSubscriber[]>('/admin/newsletter'),
  deleteNewsletter: (id: number) => request<void>(`/admin/newsletter/${id}`, { method: 'DELETE' }),
};
