/** Format tanggal + jam untuk dashboard admin. */
export const formatDateTime = (iso: string | null): string =>
  iso
    ? new Date(iso).toLocaleString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    : '-';

/** Format tanggal panjang untuk situs publik ("17 Desember 2026"). */
export const formatDateLong = (iso: string): string =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

export interface MediaUrlOptions {
  /** Base URL API, untuk path `/storage/...` hasil upload admin. */
  apiBaseUrl: string;
  /** Base URL situs publik, untuk aset tema `/assets/...` (opsional). */
  siteBaseUrl?: string;
  /** Nilai kembali saat path kosong (default: string kosong). */
  fallback?: string;
}

/** Resolusi path media relatif (`/storage/...`, `/assets/...`) jadi URL yang bisa dipakai. */
export function resolveMediaUrl(path: string, opts: MediaUrlOptions): string {
  if (!path) return opts.fallback ?? '';
  if (path.startsWith('/storage')) return opts.apiBaseUrl + path;
  if (opts.siteBaseUrl && path.startsWith('/assets')) return opts.siteBaseUrl + path;
  return path;
}
