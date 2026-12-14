import crypto from 'crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Op } from 'sequelize';
import { config } from '../config';
import { Admin } from '../models';
import { AuthedRequest, HttpError, requireAdmin, validate } from '../middleware/common';
import { sendMail } from '../lib/mailer';

const r = Router();
const limiter = (limit: number, windowMin: number) =>
  rateLimit({ windowMs: windowMin * 60 * 1000, limit, standardHeaders: true, legacyHeaders: false, message: { message: 'Terlalu banyak percobaan. Silakan coba lagi nanti.' } });

const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const publicAdmin = (a: Admin) => ({ id: a.id, name: a.name, email: a.email });
const password = z.string().min(8, 'Password minimal 8 karakter').max(100);

r.post('/login', limiter(10, 15), validate(z.object({ email: z.string().trim().email(), password: z.string().min(1) })), async (req, res) => {
  const admin = await Admin.findOne({ where: { email: req.body.email.toLowerCase() } });
  const ok = admin ? await bcrypt.compare(req.body.password, admin.passwordHash) : false;
  if (!admin || !ok) throw new HttpError(401, 'Email atau password salah');
  const token = jwt.sign({ sub: String(admin.id) }, config.jwtSecret, { expiresIn: config.jwtExpiresIn as any });
  res.json({ token, admin: publicAdmin(admin) });
});

r.get('/me', requireAdmin, (req: AuthedRequest, res) => res.json(publicAdmin(req.admin!)));

r.post('/forgot-password', limiter(5, 60), validate(z.object({ email: z.string().trim().email() })), async (req, res) => {
  const admin = await Admin.findOne({ where: { email: req.body.email.toLowerCase() } });
  if (admin) {
    const token = crypto.randomBytes(32).toString('hex');
    await admin.update({ resetTokenHash: sha256(token), resetTokenExpires: new Date(Date.now() + 60 * 60 * 1000) });
    const link = `${config.dashboardUrl}/reset-password?token=${token}`;
    await sendMail({
      to: admin.email,
      subject: 'Reset Password Dashboard Albayan Madani',
      text: `Halo ${admin.name},\n\nKami menerima permintaan reset password. Buka tautan berikut (berlaku 1 jam):\n${link}\n\nJika Anda tidak meminta ini, abaikan email ini.`,
      html: `<p>Halo ${admin.name.replace(/[<>&]/g, '')},</p><p>Kami menerima permintaan reset password. Klik tautan berikut (berlaku 1 jam):</p><p><a href="${link}">${link}</a></p><p>Jika Anda tidak meminta ini, abaikan email ini.</p>`,
    });
  }
  // Respons selalu sama agar email admin tidak bisa ditebak.
  res.json({ message: 'Jika email terdaftar, tautan reset password telah dikirim.' });
});

r.post('/reset-password', limiter(10, 60), validate(z.object({ token: z.string().length(64), password })), async (req, res) => {
  const admin = await Admin.findOne({ where: { resetTokenHash: sha256(req.body.token), resetTokenExpires: { [Op.gt]: new Date() } } });
  if (!admin) throw new HttpError(400, 'Tautan reset tidak valid atau sudah kedaluwarsa');
  await admin.update({ passwordHash: await bcrypt.hash(req.body.password, 12), resetTokenHash: null, resetTokenExpires: null });
  res.json({ message: 'Password berhasil diubah. Silakan login.' });
});

r.post('/change-password', requireAdmin, validate(z.object({ currentPassword: z.string().min(1), newPassword: password })), async (req: AuthedRequest, res) => {
  const admin = req.admin!;
  if (!(await bcrypt.compare(req.body.currentPassword, admin.passwordHash))) throw new HttpError(400, 'Password saat ini salah');
  await admin.update({ passwordHash: await bcrypt.hash(req.body.newPassword, 12) });
  res.json({ message: 'Password berhasil diubah' });
});

export default r;
