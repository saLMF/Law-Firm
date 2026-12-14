# Albayan Madani — Website Law Firm

Monorepo fullstack sesuai Developer Task.

| Folder | Isi | Teknologi | Port dev |
|---|---|---|---|
| `core/` | Backend / API | Express, Sequelize, MariaDB, TypeScript | 4000 |
| `pos/` | Frontend publik (domain utama) | Vue 3, TypeScript, Vite | 5173 |
| `dashboard/` | Frontend admin (`dashboard.domainnya.com`) | Vue 3, TypeScript, Vite, TipTap | 5174 |
| `docs/` | Dokumentasi & contoh konfigurasi deploy | — | — |
| `storage/` | File upload admin (disajikan API di `/storage`) | — | — |

## Fitur
- **Front end**: multi-page (Beranda, Tentang, Layanan, Blog, Detail Artikel, Kontak), mengikuti tema/desain yang disediakan.
- **Form kontak**: dikirim ke backend → disimpan di database → email notifikasi ke admin (honeypot + rate limit 5/jam/IP).
- **Tombol Hubungi** (header, hero, kartu layanan, tombol melayang) → chat WhatsApp; nomor & pesan awal diatur dari dashboard.
- **Dashboard admin**: login, ringkasan, CRUD artikel (editor rich text + upload gambar), CRUD layanan, pesan masuk, pengaturan situs, ganti password.
- **Reset password admin via email** (token acak sekali pakai, berlaku 1 jam, disimpan ter-hash).

## Menjalankan lokal
```bash
# 1. MariaDB
mariadb -e "CREATE DATABASE albayan CHARACTER SET utf8mb4;
            CREATE USER 'albayan'@'localhost' IDENTIFIED BY 'password-anda';
            GRANT ALL ON albayan.* TO 'albayan'@'localhost';"

# 2. Install & konfigurasi
npm install
cp core/.env.example core/.env          # isi DB_PASS, JWT_SECRET, ADMIN_*
cp pos/.env.example pos/.env
cp dashboard/.env.example dashboard/.env

# 3. Isi data awal (admin, layanan, pengaturan, 3 artikel contoh)
npm run seed

# 4. Jalankan (3 terminal)
npm run dev:core
npm run dev:pos
npm run dev:dashboard
```
Tanpa `SMTP_HOST`, email (notifikasi kontak & reset password) hanya dicetak ke console `core` — cukup untuk uji lokal.

## Endpoint API (ringkas)
Publik: `GET /api/settings`, `/api/services`, `/api/articles`, `/api/articles/categories`, `/api/articles/:slug`, `POST /api/contact`
Auth: `POST /api/auth/login | forgot-password | reset-password | change-password`, `GET /api/auth/me`
Admin (Bearer token): `/api/admin/stats`, `/articles`, `/services`, `/messages`, `/settings`, `POST /upload`

## Deploy
**Staging (Vercel atau sejenis)** — `pos` dan `dashboard` masing-masing sebagai project Vercel terpisah (root directory `pos` / `dashboard`, build `npm run build`, output `dist`; `vercel.json` sudah menangani SPA rewrite). Set env `VITE_API_URL` ke URL backend staging. Backend butuh proses Node + MariaDB persisten, jadi tidak cocok di Vercel serverless — gunakan Railway/Render/Fly atau VPS sementara, dan set `CORS_ORIGINS` serta `DASHBOARD_URL` ke URL staging.

**Production (VPS + Nginx + Certbot)**
```bash
npm install && npm run build            # build core, pos, dashboard
cp docs/deploy/albayan-core.service /etc/systemd/system/
sudo systemctl enable --now albayan-core
cp docs/deploy/nginx.conf /etc/nginx/sites-available/albayan   # ganti domain
sudo ln -s /etc/nginx/sites-available/albayan /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d domainnya.com -d www.domainnya.com -d dashboard.domainnya.com -d api.domainnya.com
```
Env production: `NODE_ENV=production`, `CORS_ORIGINS=https://domainnya.com,https://www.domainnya.com,https://dashboard.domainnya.com`, `DASHBOARD_URL=https://dashboard.domainnya.com`, `VITE_API_URL=https://api.domainnya.com` (saat build frontend), `STORAGE_DIR` ke folder yang dibackup.

## Checklist sebelum go-live
- [ ] Ganti password admin seed dan `JWT_SECRET`.
- [ ] Isi SMTP produksi dan uji form kontak + reset password.
- [ ] Ganti nomor WhatsApp, telepon, email di dashboard → Pengaturan (nilai awal placeholder).
- [ ] Hapus/ganti 3 artikel contoh (isinya generik, bukan konten resmi firma).
- [ ] Foto di tema adalah ilustrasi; ganti dengan foto asli firma bila ada.
- [ ] Backup rutin database dan folder `storage/`.
