import { reactive } from 'vue';
import { createHttpClient, type Admin } from '@albayan/shared';

export const API_URL = (() => {
  const fromEnv = ((import.meta.env.VITE_API_URL as string | undefined) || '').trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  // Dev lokal: langsung ke core. Production tanpa env: path relatif
  // (hindari localhost) — seharusnya tidak terjadi bila VITE_API_URL diset.
  if (import.meta.env.PROD) console.error('[api] VITE_API_URL belum diset untuk build production.');
  return import.meta.env.DEV ? 'http://localhost:4000' : '';
})();

export const SITE_URL = (() => {
  const fromEnv = ((import.meta.env.VITE_SITE_URL as string | undefined) || '').trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  return import.meta.env.DEV ? 'http://localhost:5173' : '';
})();

const TOKEN_KEY = 'albayan_admin_token';

export const auth = reactive({ token: localStorage.getItem(TOKEN_KEY) || '', admin: null as Admin | null });

export function setToken(token: string) {
  auth.token = token;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function logout() {
  setToken('');
  auth.admin = null;
}

export const request = createHttpClient({
  baseUrl: API_URL,
  getToken: () => auth.token,
  onUnauthorized: () => {
    if (!auth.token) return;
    logout();
    location.href = '/login';
  },
});
