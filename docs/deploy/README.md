# ARSIP — konfigurasi deploy VPS lama (tidak dipakai lagi)

File di folder ini (`nginx.conf`, `albayan-core.service`) adalah sisa strategi
deploy lama berbasis VPS + nginx + systemd. Strategi kanonik saat ini adalah
Vercel — lihat [`../DEPLOY-VERCEL.md`](../DEPLOY-VERCEL.md).

Folder ini dipertahankan sebagai referensi bila suatu saat perlu kembali ke
self-hosting. Jangan gunakan untuk deploy baru tanpa meninjau isinya terlebih
dahulu (mis. path lama `/var/www/albayan/...`).
