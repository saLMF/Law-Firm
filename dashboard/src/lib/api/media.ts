import { formatDateTime, resolveMediaUrl } from '@albayan/shared';
import { API_URL, SITE_URL } from './client';

export function mediaUrl(path: string): string {
  // Aset bawaan tema (/assets/...) ada di situs publik; upload admin (/storage/...) di API.
  return resolveMediaUrl(path, { apiBaseUrl: API_URL, siteBaseUrl: SITE_URL });
}

export const formatDate = (iso: string | null) => formatDateTime(iso);
