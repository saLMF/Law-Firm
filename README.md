# Albayan Madani & Rekan — Website & Dashboard

Monorepo untuk situs publik firma hukum, dashboard admin, dan API backend-nya.

## Arsitektur

| Folder | Aplikasi | Teknologi | Port dev | Deploy |
| --- | --- | --- | --- | --- |
| `home/` | Situs publik (beranda, blog, layanan, kontak) | Vue 3 + Vite | 5173 | Vercel |
| `dashboard/` | Dashboard admin (artikel, layanan, konsultasi, newsletter) | Vue 3 + Vite | 5174 | Vercel |
| `core/` | REST API (auth, artikel, pesan, newsletter, settings, upload) | Express 5 + Sequelize + MariaDB | 4000 | Vercel (serverless) |
| `packages/shared/` | Tipe DTO + helper HTTP bersama (`@albayan/shared`) | TypeScript | — | — |
| `storage/uploads/` | File upload dari API | — | — | Volume / `/tmp` di serverless |

Alur data: `home` dan `dashboard` memanggil `core` lewat `/api/*`
(di production diteruskan oleh rewrite `vercel.json` masing-masing frontend).

## Menjalankan secara lokal

Prasyarat: Node.js 20+, MariaDB/MySQL yang berjalan di `127.0.0.1:3306`.

```bash
# 1. Install semua workspace dari root (sekali saja, jangan per aplikasi)
npm install

# 2. Siapkan environment, sesuaikan nilainya
cp core/.env.example       core/.env
cp dashboard/.env.example  dashboard/.env
cp home/.env.example       home/.env

# 3. Buat database + akun admin awal (sesuai ADMIN_* di core/.env)
npm run seed

# 4. Jalankan (masing-masing di terminal terpisah)
npm run dev:core         # API        → http://localhost:4000
npm run dev:home         # Situs publik → http://localhost:5173
npm run dev:dashboard    # Dashboard  → http://localhost:5174
```

Login dashboard memakai `ADMIN_EMAIL` dan `ADMIN_PASSWORD` dari `core/.env`.

## Perintah

| Perintah (dari root) | Fungsi |
| --- | --- |
| `npm run dev:core` / `dev:home` / `dev:dashboard` | Menjalankan satu aplikasi |
| `npm run seed` | Membuat admin awal + data awal |
| `npm run build` | Build semua aplikasi (core → home → dashboard) |
| `npm run lint` | Lint seluruh source |
| `npm run typecheck -w core` | Typecheck backend |

## Environment variable penting

- `core/.env`: `DB_*` (database), `JWT_SECRET`, `CORS_ORIGINS`
  (origin home + dashboard), `DASHBOARD_URL` (link reset password),
  `ADMIN_*` (khusus seed).
- `dashboard/.env` / `home/.env`: di production `VITE_API_URL` diisi URL
  backend (mis. `https://law-firm-api.vercel.app`) — **jangan** localhost;
  perubahan env wajib diikuti redeploy karena nilainya dibekukan saat build.
  `VITE_SITE_URL` (dashboard saja) diisi domain situs publik.

## Dokumentasi

- **Deploy**: [`docs/DEPLOY-VERCEL.md`](docs/DEPLOY-VERCEL.md) — strategi deploy
  kanonik (Vercel, 3 project).
- Indeks dokumen: [`docs/README.md`](docs/README.md).
