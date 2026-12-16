import { reactive } from 'vue';

export const API_URL = (() => {
  const fromEnv = ((import.meta.env.VITE_API_URL as string | undefined) || '').trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  // Dev lokal: langsung ke core. Production tanpa env: path relatif,
  // diteruskan ke backend oleh rewrite di vercel.json (hindari localhost).
  return import.meta.env.DEV ? 'http://localhost:4000' : '';
})();

export interface Service { id: number; title: string; description: string; image: string }
export interface ArticleSummary { id: number; title: string; slug: string; excerpt: string; coverImage: string; category: string; publishedAt: string }
export interface Article extends ArticleSummary { content: string; author?: { name: string } | null }
export interface Paged<T> { data: T[]; page: number; limit: number; total: number; totalPages: number }
export interface Settings { whatsappNumber: string; whatsappMessage: string; phone: string; email: string; address: string; mapUrl: string }

export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string> = {}) { super(message); }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi Anda.');
  }
  const body = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const fields: Record<string, string> = {};
    for (const e of body?.errors ?? []) fields[e.field] = e.message;
    throw new ApiError(res.status, body?.message || 'Terjadi kesalahan', fields);
  }
  return body as T;
}

export const api = {
  settings: () => request<Settings>('/settings'),
  services: () => request<Service[]>('/services'),
  articles: (params: Record<string, string | number | undefined>) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)]));
    return request<Paged<ArticleSummary>>(`/articles?${qs}`);
  },
  categories: () => request<string[]>('/articles/categories'),
  article: (slug: string) => request<Article>(`/articles/${encodeURIComponent(slug)}`),
  contact: (data: { name: string; email: string; phone: string; subject: string; message: string; website: string }) =>
    request<{ message: string }>('/contact', { method: 'POST', body: JSON.stringify(data) }),
  newsletter: (email: string) =>
    request<{ message: string }>('/newsletter', { method: 'POST', body: JSON.stringify({ email }) }),
};

/** Gambar dari upload admin (/storage/...) diambil dari API; /assets/... dari folder public. */
export function mediaUrl(path: string, fallback = '/assets/office.webp'): string {
  if (!path) return fallback;
  if (path.startsWith('/storage')) return API_URL + path;
  return path;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

/* Pengaturan situs (dibagikan ke seluruh komponen) */
export const settings = reactive<Settings>({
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
