import { toQueryString, type DashboardArticle, type Paged } from '@albayan/shared';
import { request } from './client';

export const articlesApi = {
  articles: (p: Record<string, string | number | undefined>) =>
    request<Paged<DashboardArticle>>(`/admin/articles?${toQueryString(p)}`),
  article: (id: number) => request<DashboardArticle>(`/admin/articles/${id}`),
  saveArticle: (id: number | null, body: unknown) =>
    request<DashboardArticle>(id ? `/admin/articles/${id}` : '/admin/articles', { method: id ? 'PUT' : 'POST', body }),
  deleteArticle: (id: number) => request<null>(`/admin/articles/${id}`, { method: 'DELETE' }),
};
