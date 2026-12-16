// Entrypoint Vercel Serverless (@vercel/node).
// vercel.json di folder ini me-rewrite semua request ke file ini,
// lalu Express app (src/server.ts) yang menangani routing-nya.
import app from '../src/server';

export default app;
