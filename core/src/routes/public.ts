import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { Op } from 'sequelize';
import { z } from 'zod';
import { Article, Message, NewsletterSubscriber, Service } from '../models';
import { HttpError, validate } from '../middleware/common';
import { getSettings } from '../lib/settings';
import { sendMail } from '../lib/mailer';
import { escapeHtml } from '../lib/util';

const r = Router();

r.get('/settings', async (_req, res) => res.json(await getSettings(true)));

r.get('/services', async (_req, res) => {
  res.json(await Service.findAll({ where: { isActive: true }, order: [['sortOrder', 'ASC'], ['id', 'ASC']] }));
});

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(80).optional(),
});

const publishedWhere = () => ({ status: 'published' as const, publishedAt: { [Op.lte]: new Date() } });

r.get('/articles', validate(listQuery, 'query'), async (req, res) => {
  const { page, limit, q, category } = (req as any).validQuery as z.infer<typeof listQuery>;
  const where: any = publishedWhere();
  if (category) where.category = category;
  if (q) where[Op.and] = [{ [Op.or]: [{ title: { [Op.like]: `%${q}%` } }, { excerpt: { [Op.like]: `%${q}%` } }] }];
  const { rows, count } = await Article.findAndCountAll({
    where,
    attributes: ['id', 'title', 'slug', 'excerpt', 'coverImage', 'category', 'publishedAt'],
    order: [['publishedAt', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });
  res.json({ data: rows, page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) });
});

r.get('/articles/categories', async (_req, res) => {
  const rows = await Article.findAll({ where: publishedWhere(), attributes: ['category'], group: ['category'], order: [['category', 'ASC']] });
  res.json(rows.map((x) => x.category));
});

r.get('/articles/:slug', async (req, res) => {
  const article = await Article.findOne({ where: { slug: String(req.params.slug), ...publishedWhere() } });
  if (!article) throw new HttpError(404, 'Artikel tidak ditemukan');
  res.json(article);
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Terlalu banyak pesan dari alamat ini. Silakan coba lagi nanti.' },
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(120),
  email: z.string().trim().email('Format email tidak valid').max(190),
  phone: z.string().trim().max(40).regex(/^[0-9+()\-\s]*$/, 'Nomor telepon tidak valid').default(''),
  subject: z.string().trim().max(200).default(''),
  message: z.string().trim().min(10, 'Pesan minimal 10 karakter').max(5000),
  website: z.string().max(0).optional(), // honeypot: harus kosong
});

r.post('/contact', contactLimiter, validate(contactSchema), async (req, res) => {
  const { website: _hp, ...data } = req.body as z.infer<typeof contactSchema>;
  const msg = await Message.create(data);

  const settings = await getSettings();
  const to = settings.notifyEmail || settings.email;
  if (to) {
    const subject = `[Website] Pesan baru dari ${data.name}${data.subject ? ` - ${data.subject}` : ''}`;
    const text = `Nama: ${data.name}\nEmail: ${data.email}\nTelepon: ${data.phone || '-'}\nSubjek: ${data.subject || '-'}\n\n${data.message}`;
    const html = `<p><b>Nama:</b> ${escapeHtml(data.name)}<br><b>Email:</b> ${escapeHtml(data.email)}<br><b>Telepon:</b> ${escapeHtml(data.phone || '-')}<br><b>Subjek:</b> ${escapeHtml(data.subject || '-')}</p><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`;
    const sent = await sendMail({ to, subject, text, html, replyTo: data.email });
    if (sent) await msg.update({ emailSent: true });
  }
  res.status(201).json({ message: 'Pesan Anda telah terkirim. Tim kami akan segera menghubungi Anda.' });
});

const newsletterSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(190),
});

r.post('/newsletter', contactLimiter, validate(newsletterSchema), async (req, res) => {
  const { email } = req.body as z.infer<typeof newsletterSchema>;
  const [sub, created] = await NewsletterSubscriber.findOrCreate({ where: { email } });
  res.status(created ? 201 : 200).json({
    message: created ? 'Terima kasih telah berlangganan wawasan hukum kami.' : 'Email Anda sudah terdaftar dalam daftar langganan.',
    subscriber: sub,
  });
});

export default r;
