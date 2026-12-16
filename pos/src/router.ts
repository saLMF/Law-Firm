import { createRouter, createWebHistory } from 'vue-router';

const SITE = 'Albayan Madani & Rekan';

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, _from, saved) => saved || (to.hash ? { el: to.hash, top: 90 } : { top: 0 }),
  routes: [
    { path: '/', component: () => import('./pages/Home.vue'), meta: { title: 'Law Firm Bekasi', description: 'Kantor Hukum Albayan Madani & Rekan — layanan konsultasi dan pendampingan hukum keluarga, perusahaan, pidana, litigasi, dan perdata.' } },
    { path: '/tentang-kami', component: () => import('./pages/About.vue'), meta: { title: 'Tentang Kami', description: 'Profil, visi, misi, dan nilai profesionalisme Kantor Hukum Albayan Madani & Rekan.' } },
    { path: '/tentang', redirect: '/tentang-kami' },
    { path: '/layanan', component: () => import('./pages/Services.vue'), meta: { title: 'Layanan Hukum', description: 'Lima bidang praktik hukum utama: Hukum Keluarga, Hukum Perusahaan, Hukum Pidana, Litigasi, dan Hukum Perdata.' } },
    { path: '/tim', component: () => import('./pages/Team.vue'), meta: { title: 'Tim Advokat', description: 'Profil jajaran partner, advokat, dan konsultan hukum Albayan Madani & Rekan.' } },
    { path: '/blog', component: () => import('./pages/Blog.vue'), meta: { title: 'Artikel Hukum', description: 'Kumpulan artikel dan edukasi hukum terbaru dari tim advokat Albayan Madani & Rekan.' } },
    { path: '/blog/:slug', component: () => import('./pages/BlogDetail.vue'), meta: { title: 'Artikel', description: 'Baca artikel dan analisis hukum dari Albayan Madani & Rekan.' } },
    { path: '/kontak', component: () => import('./pages/Contact.vue'), meta: { title: 'Kontak', description: 'Hubungi Kantor Hukum Albayan Madani & Rekan untuk konsultasi hukum melalui WhatsApp atau formulir kontak.' } },
    { path: '/:rest(.*)*', component: () => import('./pages/NotFound.vue'), meta: { title: 'Halaman tidak ditemukan' } },
  ],
});

router.afterEach((to) => {
  document.title = `${to.meta.title as string} | ${SITE}`;
  const desc = to.meta.description as string | undefined;
  if (desc) {
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', 'description');
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', desc);
  }
});
