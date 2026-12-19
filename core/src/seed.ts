import bcrypt from 'bcryptjs';
import { sequelize } from './db';
import { Admin, Article, Service, Setting, SETTING_DEFS } from './models';
import { saveSettings } from './lib/settings';
import { slugify } from './lib/util';

const services = [
  ['Litigasi & Penyelesaian Sengketa', 'Pendampingan perkara di pengadilan, arbitrase, serta penyelesaian sengketa alternatif.', '/assets/litigation.webp'],
  ['Korporasi & Bisnis', 'Konsultasi hukum bisnis, pendirian dan tata kelola perusahaan, kontrak, serta kepatuhan.', '/assets/corporate.webp'],
  ['Hukum Perdata', 'Perjanjian, wanprestasi, pertanahan, waris, dan sengketa perdata lainnya.', '/assets/civil.webp'],
  ['Hukum Keluarga', 'Perkara perkawinan, waris, harta bersama, dan perlindungan hak keluarga.', '/assets/family.webp'],
  ['Hukum Pidana', 'Pendampingan dan pembelaan hukum secara profesional dan berkeadilan.', '/assets/criminal.webp'],
];

// Artikel contoh agar halaman blog tidak kosong. Ganti/hapus lewat dashboard sebelum go-live.
const articles = [
  ['Mengenal Wanprestasi dalam Perjanjian', 'Perdata', 'Wanprestasi terjadi ketika salah satu pihak tidak memenuhi kewajiban yang telah disepakati dalam perjanjian.',
    '<p>Wanprestasi umumnya diartikan sebagai kondisi ketika salah satu pihak dalam perjanjian tidak melaksanakan kewajibannya sebagaimana disepakati.</p><h2>Bentuk-bentuk wanprestasi</h2><ul><li>Tidak melakukan apa yang dijanjikan</li><li>Melakukan, tetapi tidak sebagaimana mestinya</li><li>Terlambat memenuhi kewajiban</li></ul><p>Setiap kasus memiliki fakta yang berbeda. Konsultasikan dokumen perjanjian Anda kepada advokat sebelum mengambil langkah hukum.</p>'],
  ['Hal yang Perlu Disiapkan Sebelum Mendirikan Perusahaan', 'Korporasi', 'Pendirian badan usaha membutuhkan perencanaan mulai dari bentuk badan hukum, modal, hingga perizinan.',
    '<p>Sebelum mendirikan perusahaan, pelaku usaha perlu menentukan bentuk badan usaha, struktur kepemilikan, dan kegiatan usaha yang akan dijalankan.</p><h2>Poin yang perlu disiapkan</h2><ol><li>Bentuk badan usaha dan nama perusahaan</li><li>Struktur permodalan dan pemegang saham</li><li>Maksud, tujuan, serta kegiatan usaha</li><li>Perizinan berusaha sesuai bidang usaha</li></ol><p>Pendampingan hukum sejak awal membantu menghindari sengketa internal di kemudian hari.</p>'],
  ['Mengapa Konsultasi Hukum Sebaiknya Dilakukan Sejak Dini', 'Umum', 'Konsultasi sejak dini membantu Anda memahami hak, risiko, dan pilihan penyelesaian sebelum masalah membesar.',
    '<p>Banyak sengketa berawal dari hal yang sebenarnya bisa dicegah, misalnya perjanjian yang kurang jelas atau dokumen yang tidak lengkap.</p><p>Dengan berkonsultasi lebih awal, Anda dapat memahami posisi hukum, menimbang risiko, dan memilih jalur penyelesaian yang paling sesuai.</p>'],
] as const;

async function main() {
  if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {
    throw new Error('ADMIN_PASSWORD wajib diisi di production — seed menolak memakai password bawaan.');
  }
  await sequelize.sync();

  const email = (process.env.ADMIN_EMAIL || 'admin@domainnya.com').toLowerCase();
  const pass = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const [admin, created] = await Admin.findOrCreate({
    where: { email },
    defaults: { name: process.env.ADMIN_NAME || 'Administrator', email, passwordHash: await bcrypt.hash(pass, 12) },
  });
  console.log(created ? `Admin dibuat: ${admin.email}` : `Admin sudah ada: ${admin.email} (password tidak diubah)`);

  if ((await Service.count()) === 0) {
    await Service.bulkCreate(services.map(([title, description, image], i) => ({ title, description, image, sortOrder: i, isActive: true })));
    console.log('Layanan awal dibuat');
  }
  if ((await Setting.count()) === 0) {
    await saveSettings(Object.fromEntries(Object.entries(SETTING_DEFS).map(([k, d]) => [k, d.default])));
    console.log('Pengaturan awal dibuat (WhatsApp & email masih placeholder - ubah di dashboard)');
  }
  if ((await Article.count()) === 0) {
    const now = Date.now();
    await Article.bulkCreate(articles.map(([title, category, excerpt, content], i) => ({
      title, category, excerpt, content, coverImage: '', status: 'published' as const,
      slug: slugify(title),
      publishedAt: new Date(now - i * 86400000),
    })));
    console.log('Artikel contoh dibuat');
  }
  await sequelize.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
