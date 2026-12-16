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
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.corsOrigins, credentials: false }));
app.use(express.json({ limit: '2mb' }));

// Vercel (rewrite ke serverless function) kadang mengirim path tanpa prefix
// /api, mis. /auth/login. Kembalikan prefix-nya agar route tetap ditemukan.
app.use((req, _res, next) => {
  if (/^\/(auth|admin)(\/|$|\?)/.test(req.url)) req.url = '/api' + req.url;
  next();
});

let dbInitPromise: Promise<void> | null = null;
const ensureDb = async (_req: express.Request, _res: express.Response, next: express.NextFunction) => {
  try {
    if (!dbInitPromise) {
      dbInitPromise = (async () => {
        await sequelize.authenticate();
        await sequelize.sync();
      })();
    }
    await dbInitPromise;
    next();
  } catch (err) {
    dbInitPromise = null;
    next(err);
  }
};

app.use('/storage', express.static(config.storageDir, { maxAge: '7d', index: false, dotfiles: 'deny' }));
app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api', ensureDb, publicRoutes);
app.use('/api/auth', ensureDb, authRoutes);
app.use('/api/admin', ensureDb, adminRoutes);

app.use(notFound);
app.use(errorHandler);

async function main() {
  await sequelize.authenticate();
  await sequelize.sync();
  app.listen(config.port, () => console.log(`[core] API berjalan di http://localhost:${config.port}`));
}

if (require.main === module) {
  main().catch((e) => {
    console.error('[core] gagal start:', e);
    process.exit(1);
  });
}

export default app;