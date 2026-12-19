import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import multer from 'multer';
import { fn, col, literal, Op } from 'sequelize';
import { z } from 'zod';
import { config } from '../config';
import { Article, Message, NewsletterSubscriber, Service, SETTING_DEFS } from '../models';
import { HttpError, requireAdmin, validate } from '../middleware/common';
import { cleanHtml, uniqueArticleSlug } from '../lib/util';
import { getSettings, saveSettings } from '../lib/settings';

const r = Router();
r.use(requireAdmin);

const id = (v: unknown) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(400, 'ID tidak valid');
  return n;
};
const paging = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  q: z.string().trim().max(100).optional(),
  status: z.enum(['draft', 'published']).optional(),
  category: z.string().trim().max(80).optional(),
});
type Paging = z.infer<typeof paging>;

/* ---------- Dashboard ---------- */
r.get('/stats', async (_req, res) => {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const [published, draft, articlesThisMonth, unread, messages, messagesThisMonth, services, newsletter] = await Promise.all([
    Article.count({ where: { status: 'published' } }),
    Article.count({ where: { status: 'draft' } }),
    Article.count({ where: { createdAt: { [Op.gte]: monthStart } } }),
    Message.count({ where: { isRead: false } }),
    Message.count(),
    Message.count({ where: { createdAt: { [Op.gte]: monthStart } } }),
    Service.count(),
    NewsletterSubscriber.count(),
  ]);
  const latestMessages = await Message.findAll({ order: [['createdAt', 'DESC']], limit: 5 });
  const catRows = (await Article.findAll({
    attributes: ['category', [fn('COUNT', col('id')), 'count']],
    group: ['category'],
    order: [[literal('count'), 'DESC']],
    raw: true,
  })) as unknown as { category: string; count: string | number }[];
  res.json({
    articles: { published, draft, total: published + draft, thisMonth: articlesThisMonth },
    messages: { unread, total: messages, thisMonth: messagesThisMonth },
    services,
    newsletter,
    categories: catRows.map((r) => ({ name: r.category, count: Number(r.count) || 0 })),
    latestMessages,
  });
});

/* ---------- Articles ---------- */
const articleSchema = z.object({
  title: z.string().trim().min(3, 'Judul minimal 3 karakter').max(200),
  excerpt: z.string().trim().max(500).default(''),
  content: z.string().min(1, 'Isi artikel wajib diisi'),
  coverImage: z.string().trim().max(300).default(''),
  category: z.string().trim().min(1).max(80).default('Umum'),
  status: z.enum(['draft', 'published']).default('draft'),
  publishedAt: z.string().datetime().nullable().optional(),
});

function articleFields(d: z.infer<typeof articleSchema>, existing?: Article) {
  const publishedAt = d.status === 'published' ? (d.publishedAt ? new Date(d.publishedAt) : existing?.publishedAt ?? new Date()) : null;
  return { title: d.title, excerpt: d.excerpt, content: cleanHtml(d.content), coverImage: d.coverImage, category: d.category, status: d.status, publishedAt };
}

r.get('/articles', validate(paging, 'query'), async (req, res) => {
  const { page, limit, q, status, category } = (req as any).validQuery as Paging;
  const where: any = {};
  if (status) where.status = status;
  if (category) where.category = category;
  if (q) where.title = { [Op.like]: `%${q}%` };
  const { rows, count } = await Article.findAndCountAll({
    where, attributes: { exclude: ['content'] }, order: [['createdAt', 'DESC']], limit, offset: (page - 1) * limit,
  });
  res.json({ data: rows, page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) });
});

r.get('/articles/:id', async (req, res) => {
  const a = await Article.findByPk(id(req.params.id));
  if (!a) throw new HttpError(404, 'Artikel tidak ditemukan');
  res.json(a);
});

r.post('/articles', validate(articleSchema), async (req, res) => {
  const f = articleFields(req.body);
  res.status(201).json(await Article.create({ ...f, slug: await uniqueArticleSlug(f.title) }));
});

r.put('/articles/:id', validate(articleSchema), async (req, res) => {
  const a = await Article.findByPk(id(req.params.id));
  if (!a) throw new HttpError(404, 'Artikel tidak ditemukan');
  const f = articleFields(req.body, a);
  // slug sengaja tidak berubah saat judul diedit agar URL lama tetap berlaku
  res.json(await a.update(f));
});

r.delete('/articles/:id', async (req, res) => {
  const n = await Article.destroy({ where: { id: id(req.params.id) } });
  if (!n) throw new HttpError(404, 'Artikel tidak ditemukan');
  res.status(204).end();
});

/* ---------- Services ---------- */
const serviceSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(5).max(600),
  image: z.string().trim().max(300).default(''),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

r.get('/services', async (_req, res) => res.json(await Service.findAll({ order: [['sortOrder', 'ASC'], ['id', 'ASC']] })));
r.post('/services', validate(serviceSchema), async (req, res) => res.status(201).json(await Service.create(req.body)));
r.put('/services/:id', validate(serviceSchema), async (req, res) => {
  const s = await Service.findByPk(id(req.params.id));
  if (!s) throw new HttpError(404, 'Layanan tidak ditemukan');
  res.json(await s.update(req.body));
});
r.delete('/services/:id', async (req, res) => {
  const n = await Service.destroy({ where: { id: id(req.params.id) } });
  if (!n) throw new HttpError(404, 'Layanan tidak ditemukan');
  res.status(204).end();
});

/* ---------- Messages ---------- */
r.get('/messages', validate(paging.extend({ unread: z.enum(['1']).optional(), read: z.enum(['1']).optional() }), 'query'), async (req, res) => {
  const { page, limit, q, unread, read } = (req as any).validQuery as Paging & { unread?: '1'; read?: '1' };
  const where: any = {};
  if (unread) where.isRead = false;
  if (read) where.isRead = true;
  if (q) where[Op.or] = [{ name: { [Op.like]: `%${q}%` } }, { email: { [Op.like]: `%${q}%` } }, { subject: { [Op.like]: `%${q}%` } }];
  const { rows, count } = await Message.findAndCountAll({ where, order: [['createdAt', 'DESC']], limit, offset: (page - 1) * limit });
  res.json({ data: rows, page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) });
});
r.patch('/messages/:id/read', validate(z.object({ isRead: z.boolean() })), async (req, res) => {
  const m = await Message.findByPk(id(req.params.id));
  if (!m) throw new HttpError(404, 'Pesan tidak ditemukan');
  res.json(await m.update({ isRead: req.body.isRead }));
});
r.delete('/messages/:id', async (req, res) => {
  const n = await Message.destroy({ where: { id: id(req.params.id) } });
  if (!n) throw new HttpError(404, 'Pesan tidak ditemukan');
  res.status(204).end();
});

/* ---------- Settings ---------- */
const settingsSchema = z.object({
  whatsappNumber: z.string().trim().regex(/^\d{8,16}$/, 'Gunakan format internasional tanpa + atau spasi, contoh 6281234567890'),
  whatsappMessage: z.string().trim().max(300),
  phone: z.string().trim().max(40),
  email: z.union([z.string().trim().email(), z.literal('')]),
  address: z.string().trim().max(300),
  mapUrl: z.union([z.string().trim().url(), z.literal('')]),
  notifyEmail: z.union([z.string().trim().email(), z.literal('')]),
}) satisfies z.ZodType<Record<keyof typeof SETTING_DEFS, string>>;

r.get('/settings', async (_req, res) => res.json(await getSettings()));
r.put('/settings', validate(settingsSchema), async (req, res) => {
  await saveSettings(req.body);
  res.json(await getSettings());
});

/* ---------- Upload ---------- */
const uploadDir = path.join(config.storageDir, 'uploads');
try {
  fs.mkdirSync(uploadDir, { recursive: true });
} catch (err) {
  // Di serverless filesystem bawaan read-only: jangan gagalkan seluruh API
  // hanya karena folder upload tidak bisa dibuat; endpoint upload akan
  // gagal sendiri saat benar-benar dipakai.
  console.error('[core] folder upload tidak bisa dibuat:', (err as Error).message);
}
const EXT: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => (EXT[file.mimetype] ? cb(null, true) : cb(new HttpError(400, 'Hanya file JPG, PNG, WEBP, atau GIF'))),
});
r.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) throw new HttpError(400, 'File tidak ditemukan');
  res.status(201).json({ url: `/storage/uploads/${req.file.filename}` });
});

r.get('/newsletter', async (_req, res) => {
  const rows = await NewsletterSubscriber.findAll({ order: [['createdAt', 'DESC']] });
  res.json(rows);
});

r.delete('/newsletter/:id', async (req, res) => {
  const row = await NewsletterSubscriber.findByPk(Number(req.params.id));
  if (!row) throw new HttpError(404, 'Pelanggan tidak ditemukan');
  await row.destroy();
  res.status(204).end();
});

export default r;
