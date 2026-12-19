export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

export interface RequestOptions {
  method?: string;
  /** Body objek: otomatis di-JSON.stringify + Content-Type application/json. */
  body?: unknown;
  /** Body multipart; menang atas `body` jika diisi. */
  form?: FormData;
}

export interface HttpClientOptions {
  /** Base URL API; path request selalu diawali `/api`. */
  baseUrl: string;
  /** Token getter, mis. () => auth.token. */
  getToken?: () => string | null | undefined;
  /** Dipanggil saat response 401. */
  onUnauthorized?: () => void;
  /** Pesan saat fetch gagal total (jaringan). */
  networkErrorMessage?: string;
  /** Pesan fallback saat response error tanpa `message`. */
  defaultErrorMessage?: string;
}

/**
 * Membuat `request<T>(path, options)` dengan penanganan token, JSON/multipart,
 * mapping error field, dan hook 401 yang sama untuk semua app.
 */
export function createHttpClient(options: HttpClientOptions) {
  const {
    baseUrl,
    getToken,
    onUnauthorized,
    networkErrorMessage = 'Tidak dapat terhubung ke server',
    defaultErrorMessage = 'Terjadi kesalahan',
  } = options;

  return async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {};
    const token = getToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';

    let res: Response;
    try {
      res = await fetch(`${baseUrl}/api${path}`, {
        method: opts.method || 'GET',
        headers,
        body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
      });
    } catch (err) {
      // Detail teknis aman untuk debugging (path saja, tanpa token/body);
      // pesan ke pengguna tetap ramah dan tidak membedakan penyebab jaringan.
      console.error('[api] network error', path, err);
      throw new ApiError(0, networkErrorMessage);
    }

    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) {
      if (data === null) console.error('[api] HTTP error (non-JSON)', res.status, path);
      if (res.status === 401) onUnauthorized?.();
      const fields: Record<string, string> = {};
      for (const e of data?.errors ?? []) fields[e.field] = e.message;
      throw new ApiError(res.status, data?.message || defaultErrorMessage, fields);
    }
    return data as T;
  };
}

/** Serialisasi query params, membuang nilai undefined / string kosong. */
export function toQueryString(params: Record<string, string | number | undefined>): string {
  return new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => [k, String(v)]),
  ).toString();
}

/**
 * Petakan error dari request ke state halaman.
 * - `ApiError`: salin `err.fields` ke `target` (mengganti isi lama) lalu kembalikan pesannya.
 * - Error lain: kembalikan `fallback`; `target` tidak disentuh.
 * - `preferredField`: kalau `ApiError.fields[preferredField]` ada, pesan field itu yang dikembalikan.
 */
export function applyFieldErrors(
  err: unknown,
  target: Record<string, string> = {},
  fallback = 'Terjadi kesalahan',
  preferredField?: string,
): string {
  if (!(err instanceof ApiError)) return fallback;
  for (const key of Object.keys(target)) delete target[key];
  Object.assign(target, err.fields);
  if (preferredField && err.fields[preferredField]) return err.fields[preferredField];
  return err.message;
}
