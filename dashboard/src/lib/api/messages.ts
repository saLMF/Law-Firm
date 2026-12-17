import { toQueryString, type Message, type Paged } from '@albayan/shared';
import { request } from './client';

export const messagesApi = {
  messages: (p: Record<string, string | number | undefined>) =>
    request<Paged<Message>>(`/admin/messages?${toQueryString(p)}`),
  markMessage: (id: number, isRead: boolean) =>
    request<Message>(`/admin/messages/${id}/read`, { method: 'PATCH', body: { isRead } }),
  deleteMessage: (id: number) => request<null>(`/admin/messages/${id}`, { method: 'DELETE' }),
};
