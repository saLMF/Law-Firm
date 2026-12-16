import 'dotenv/config';
import path from 'path';

const need = (key: string, fallback?: string): string => {
  const v = process.env[key] ?? fallback;
  if (v === undefined || v === '') throw new Error(`Environment variable ${key} wajib diisi`);
  return v;
};

const list = (v?: string) => (v || '').split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);
const origin = (v: string | undefined, fallback = '') => (v || fallback).replace(/\/+$/, '');
const isProd = process.env.NODE_ENV === 'production';
const jwtSecret = need('JWT_SECRET');
if (isProd && jwtSecret.length < 32) throw new Error('JWT_SECRET minimal 32 karakter di production');

const dashboardUrl = origin(process.env.DASHBOARD_URL, 'http://localhost:5174');
const siteUrl = origin(process.env.PUBLIC_SITE_URL, isProd ? '' : 'http://localhost:5173');
const corsOrigins = [...new Set([
  ...list(process.env.CORS_ORIGINS),
  dashboardUrl,
  siteUrl,
  ...(isProd ? [] : ['http://localhost:5173', 'http://localhost:5174']),
].filter(Boolean))];

export const config = {
  isProd,
  port: Number(process.env.PORT || 4000),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    name: need('DB_NAME', 'albayan'),
    user: need('DB_USER', 'albayan'),
    pass: process.env.DB_PASS || '',
    ssl: process.env.DB_SSL === 'true',
  },
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  corsOrigins,
  dashboardUrl,
  siteUrl,
  storageDir: process.env.STORAGE_DIR || path.resolve(__dirname, '../../storage'),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'Albayan Madani <no-reply@localhost>',
  },
};
