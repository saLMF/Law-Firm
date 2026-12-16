# Deploy Vercel (3 project)

Arsitektur: `home` (situs publik), `dashboard` (admin), `core` (API).
Frontend memanggil backend dengan path relatif `/api/...`; `vercel.json`
di `home`/`dashboard` meneruskan request itu ke `https://api-albayan.vercel.app`.
Jangan pernah mengandalkan fallback `localhost:4000` di production.

## 1. Project API — root directory: `core/`

- Framework: Other. Build command: kosongkan (Vercel menjalankan
  `api/index.ts` sebagai serverless function via `@vercel/node`).
- Environment variables (Settings → Environment Variables):
  - `NODE_ENV=production`
  - `JWT_SECRET=<string acak panjang, minimal 32 karakter>` (mis. `openssl rand -hex 48`)
  - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` — database MariaDB/MySQL
    **remote** yang bisa diakses internet (mis. TiDB Cloud, Aiven, Railway).
    `127.0.0.1` tidak akan bekerja di Vercel.
  - `DB_SSL=true` jika database remote mewajibkan TLS.
  - `CORS_ORIGINS=https://lawfirm-dash.vercel.app,<domain situs publik (home)>`
  - `DASHBOARD_URL=https://lawfirm-dash.vercel.app`
  - `STORAGE_DIR=/tmp/storage` (upload bersifat sementara di Vercel —
    untuk permanen gunakan object storage seperti S3/R2).
- Cek kesehatan: buka `https://api-albayan.vercel.app/health` → harus
  membalas `{"ok":true}`.

## 2. Project Dashboard — root directory: `dashboard/`

- Build default Vite. Environment variables:
  - `VITE_API_URL` — **kosongkan** (proxy `vercel.json` yang meneruskan).
  - `VITE_SITE_URL=https://<domain situs publik (home)>` — untuk tombol
    "Lihat Website" dan gambar bawaan tema.
- Jika domain backend bukan `api-albayan.vercel.app`, ubah URL pada
  `dashboard/vercel.json` (dan `home/vercel.json`) sebelum deploy.

## 3. Project Situs Publik — root directory: `home/`

- Build default Vite. `VITE_API_URL` kosongkan (proxy `vercel.json`).

## Catatan penting

- Perubahan environment variable di Vercel **tidak berlaku** sampai
  project di-deploy ulang (Deployments → Redeploy).
- Gejala "Tidak dapat terhubung ke server" / `ERR_CONNECTION_REFUSED`
  pada request ke `localhost:4000` berarti build production masih
  menunjuk ke localhost — periksa env project frontend terkait.
- Gejala `{"message":"Endpoint tidak ditemukan"}` berarti request sampai
  ke API tetapi path-nya tidak cocok dengan route (cek `vercel.json`
  proxy dan prefix `/api`).
