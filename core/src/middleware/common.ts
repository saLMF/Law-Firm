import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ZodError, ZodTypeAny } from 'zod';
import { config } from '../config';
import { Admin } from '../models';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const validate = (schema: ZodTypeAny, source: 'body' | 'query' = 'body') =>
  (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(source === 'body' ? req.body : req.query);
    if (!parsed.success) return next(parsed.error);
    if (source === 'body') req.body = parsed.data;
    else (req as any).validQuery = parsed.data;
    next();
  };

export interface AuthedRequest extends Request { admin?: Admin }

export async function requireAdmin(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  try {
    const payload = jwt.verify(token, config.jwtSecret) as { sub: string };
    const admin = await Admin.findByPk(Number(payload.sub));
    if (!admin) throw new Error('no admin');
    req.admin = admin;
    next();
  } catch {
    next(new HttpError(401, 'Sesi tidak valid atau sudah berakhir'));
  }
}

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'Endpoint tidak ditemukan'));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(422).json({ message: 'Data tidak valid', errors: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })) });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if ((err as any)?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Ukuran file maksimal 3 MB' });
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server' });
}
