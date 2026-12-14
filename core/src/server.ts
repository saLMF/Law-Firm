import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { sequelize } from './db';
import './models';
import publicRoutes from './routes/public';
import authRoutes from './routes/auth';
import adminRoutes from './routes/admin';
import { errorHandler, notFound } from './middleware/common';

export const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // gambar /storage dipakai domain lain
app.use(cors({ origin: config.corsOrigins, credentials: false }));
app.use(express.json({ limit: '2mb' }));

app.use('/storage', express.static(config.storageDir, { maxAge: '7d', index: false, dotfiles: 'deny' }));
app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use(notFound);
app.use(errorHandler);

async function main() {
  await sequelize.authenticate();
  await sequelize.sync(); // membuat tabel yang belum ada (tidak mengubah tabel existing)
  app.listen(config.port, () => console.log(`[core] API berjalan di http://localhost:${config.port}`));
}

if (require.main === module) {
  main().catch((e) => {
    console.error('[core] gagal start:', e);
    process.exit(1);
  });
}
