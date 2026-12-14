import nodemailer from 'nodemailer';
import { config } from '../config';

const transporter = config.smtp.host
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    })
  : null;

export interface MailInput { to: string; subject: string; text: string; html?: string; replyTo?: string }

/** Mengembalikan true jika email benar-benar terkirim. Tanpa SMTP, isi email dicetak ke console. */
export async function sendMail(m: MailInput): Promise<boolean> {
  if (!transporter) {
    console.log(`[mail:dev] to=${m.to} subject="${m.subject}"\n${m.text}\n`);
    return false;
  }
  try {
    await transporter.sendMail({ from: config.smtp.from, ...m });
    return true;
  } catch (err) {
    console.error('[mail] gagal kirim:', (err as Error).message);
    return false;
  }
}
