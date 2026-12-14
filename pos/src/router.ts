import { createRouter, createWebHistory } from 'vue-router';

const SITE = 'Albayan Madani & Rekan';

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, _from, saved) => saved || (to.hash ? { el: to.hash, top: 90 } : { top: 0 }),
  routes: [
    { path: '/', component: () => import('./pages/Home.vue'), meta: { title: 'Law Firm Bekasi' } },
    { path: '/tentang', component: () => import('./pages/About.vue'), meta: { title: 'Tentang Kami' } },
    { path: '/layanan', component: () => import('./pages/Services.vue'), meta: { title: 'Layanan Hukum' } },
    { path: '/blog', component: () => import('./pages/Blog.vue'), meta: { title: 'Artikel Hukum' } },
    { path: '/blog/:slug', component: () => import('./pages/BlogDetail.vue'), meta: { title: 'Artikel' } },
    { path: '/kontak', component: () => import('./pages/Contact.vue'), meta: { title: 'Kontak' } },
    { path: '/:rest(.*)*', component: () => import('./pages/NotFound.vue'), meta: { title: 'Halaman tidak ditemukan' } },
  ],
});

router.afterEach((to) => {
  document.title = `${to.meta.title as string} | ${SITE}`;
});
