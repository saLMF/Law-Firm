import { reactive } from 'vue';
import {
  createHttpClient,
  formatDateLong,
  resolveMediaUrl,
  toQueryString,
  type Paged,
  type PublicArticle,
  type PublicArticleSummary,
  type PublicService,
  type PublicSettings,
} from '@albayan/shared';

export { ApiError } from '@albayan/shared';
export type {
  Paged,
  PublicArticle as Article,
  PublicArticleSummary as ArticleSummary,
  PublicService as Service,
  PublicSettings as Settings,
} from '@albayan/shared';

export const API_URL = (() => {
  const fromEnv = ((import.meta.env.VITE_API_URL as string | undefined) || '').trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  // Dev lokal: langsung ke core. Production tanpa env: path relatif
  // (hindari localhost) — seharusnya tidak terjadi bila VITE_API_URL diset.
  if (import.meta.env.PROD) console.error('[api] VITE_API_URL belum diset untuk build production.');
  return import.meta.env.DEV ? 'http://localhost:4000' : '';
})();

const request = createHttpClient({
  baseUrl: API_URL,
  networkErrorMessage: 'Tidak dapat terhubung ke server. Periksa koneksi Anda.',
});

export const api = {
  settings: () => request<PublicSettings>('/settings'),
  services: () => request<PublicService[]>('/services'),
  articles: (params: Record<string, string | number | undefined>) =>
    request<Paged<PublicArticleSummary>>(`/articles?${toQueryString(params)}`),
  categories: () => request<string[]>('/articles/categories'),
  article: (slug: string) => request<PublicArticle>(`/articles/${encodeURIComponent(slug)}`),
  contact: (data: { name: string; email: string; phone: string; subject: string; message: string; website: string }) =>
    request<{ message: string }>('/contact', { method: 'POST', body: data }),
  newsletter: (email: string) =>
    request<{ message: string }>('/newsletter', { method: 'POST', body: { email } }),
};

/** Gambar dari upload admin (/storage/...) diambil dari API; /assets/... dari folder public. */
export function mediaUrl(path: string, fallback = '/assets/office.webp'): string {
  return resolveMediaUrl(path, { apiBaseUrl: API_URL, fallback });
}

export const formatDate = (iso: string) => formatDateLong(iso);

/* Pengaturan situs (dibagikan ke seluruh komponen) */
export const settings = reactive<PublicSettings>({
  whatsappNumber: '', whatsappMessage: '', phone: '', email: '', address: '', mapUrl: '',
});
let loaded = false;
export async function loadSettings() {
  if (loaded) return;
  try { Object.assign(settings, await api.settings()); loaded = true; } catch { /* footer tetap tampil tanpa data */ }
}

export function whatsappLink(text?: string): string {
  const msg = text ?? settings.whatsappMessage;
  return `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}
