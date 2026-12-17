/**
 * Client API dashboard admin — dipecah per domain resource.
 * Import tetap dari `../lib/api` seperti sebelumnya; `api` menggabungkan semua domain.
 */
import { authApi } from './auth';
import { articlesApi } from './articles';
import { servicesApi } from './services';
import { messagesApi } from './messages';
import { settingsApi } from './settings';
import { newsletterApi } from './newsletter';
import { uploadsApi } from './uploads';
import { statsApi } from './stats';

export { API_URL, SITE_URL, auth, setToken, logout, request } from './client';
export { mediaUrl, formatDate } from './media';
export { ApiError } from '@albayan/shared';
export type {
  Admin,
  Message,
  NewsletterSubscriber,
  Paged,
  SiteSettings,
  Stats,
} from '@albayan/shared';
export type { DashboardArticle as Article, DashboardService as Service } from '@albayan/shared';

export const api = {
  ...authApi,
  ...statsApi,
  ...articlesApi,
  ...servicesApi,
  ...messagesApi,
  ...settingsApi,
  ...uploadsApi,
  ...newsletterApi,
};
