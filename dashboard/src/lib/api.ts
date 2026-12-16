import { reactive } from 'vue';

export const API_URL = (() => {
  const fromEnv = ((import.meta.env.VITE_API_URL as string | undefined) || '').trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  // Dev lokal: langsung ke core. Production tanpa env: path relatif,
  // diteruskan ke backend oleh rewrite di vercel.json (hindari localhost).
  return import.meta.env.DEV ? 'http://localhost:4000' : '';
})();
export const SITE_URL = (() => {
  const fromEnv = ((import.meta.env.VITE_SITE_URL as string | undefined) || '').trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  return import.meta.env.DEV ? 'http://localhost:5173' : '';
})();
const TOKEN_KEY = 'albayan_admin_token';

export interface Admin { id: number; name: string; email: string }
export interface Paged<T> { data: T[]; page: number; limit: number; total: number; totalPages: number }
export interface Article { id: number; title: string; slug: string; excerpt: string; content: string; coverImage: string; category: string; status: 'draft' | 'published'; publishedAt: string | null; createdAt: string }
export interface Service { id: number; title: string; description: string; image: string; sortOrder: number; isActive: boolean }
export interface Message { id: number; name: string; email: string; phone: string; subject: string; message: string; isRead: boolean; emailSent: boolean; createdAt: string }
export interface SiteSettings { whatsappNumber: string; whatsappMessage: string; phone: string; email: string; address: string; mapUrl: string; notifyEmail: string }
export interface Stats { articles: { published: number; draft: number; total?: number; thisMonth?: number }; messages: { unread: number; total: number; thisMonth?: number }; services: number; newsletter?: number; latestMessages: Message[] }

export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string> = {}) { super(message); }
}

export const auth = reactive({ token: localStorage.getItem(TOKEN_KEY) || '', admin: null as Admin | null });
export function setToken(token: string) {
  auth.token = token;
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);
}
export function logout() { setToken(''); auth.admin = null; }

async function request<T>(path: string, opts: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (auth.token) headers.Authorization = `Bearer ${auth.token}`;
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, { method: opts.method || 'GET', headers, body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined) });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server');
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && auth.token) { logout(); location.href = '/login'; }
    const fields: Record<string, string> = {};
    for (const e of data?.errors ?? []) fields[e.field] = e.message;
    throw new ApiError(res.status, data?.message || 'Terjadi kesalahan', fields);
  }
  return data as T;
}

const qs = (p: Record<string, string | number | undefined>) =>
  new URLSearchParams(Object.entries(p).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)])).toString();

export interface NewsletterSubscriber { id: number; email: string; createdAt: string }

export const api = {
  login: (email: string, password: string) => request<{ token: string; admin: Admin }>('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request<Admin>('/auth/me'),
  forgot: (email: string) => request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: { email } }),
  reset: (token: string, password: string) => request<{ message: string }>('/auth/reset-password', { method: 'POST', body: { token, password } }),
  changePassword: (currentPassword: string, newPassword: string) => request<{ message: string }>('/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } }),

  stats: () => request<Stats>('/admin/stats'),
  articles: (p: Record<string, string | number | undefined>) => request<Paged<Article>>(`/admin/articles?${qs(p)}`),
  article: (id: number) => request<Article>(`/admin/articles/${id}`),
  saveArticle: (id: number | null, body: unknown) => request<Article>(id ? `/admin/articles/${id}` : '/admin/articles', { method: id ? 'PUT' : 'POST', body }),
  deleteArticle: (id: number) => request<null>(`/admin/articles/${id}`, { method: 'DELETE' }),

  services: () => request<Service[]>('/admin/services'),
  saveService: (id: number | null, body: unknown) => request<Service>(id ? `/admin/services/${id}` : '/admin/services', { method: id ? 'PUT' : 'POST', body }),
  deleteService: (id: number) => request<null>(`/admin/services/${id}`, { method: 'DELETE' }),

  messages: (p: Record<string, string | number | undefined>) => request<Paged<Message>>(`/admin/messages?${qs(p)}`),
  markMessage: (id: number, isRead: boolean) => request<Message>(`/admin/messages/${id}/read`, { method: 'PATCH', body: { isRead } }),
  deleteMessage: (id: number) => request<null>(`/admin/messages/${id}`, { method: 'DELETE' }),

  settings: () => request<SiteSettings>('/admin/settings'),
  saveSettings: (body: SiteSettings) => request<SiteSettings>('/admin/settings', { method: 'PUT', body }),

  upload: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ url: string }>('/admin/upload', { method: 'POST', form });
  },
  newsletter: () => request<NewsletterSubscriber[]>('/admin/newsletter'),
  deleteNewsletter: (id: number) => request<void>(`/admin/newsletter/${id}`, { method: 'DELETE' }),
};

export function mediaUrl(path: string): string {
  if (!path) return '';
  if (path.startsWith('/storage')) return API_URL + path;
  if (path.startsWith('/assets')) return SITE_URL + path; // aset bawaan tema ada di situs publik
  return path;
}
export const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
