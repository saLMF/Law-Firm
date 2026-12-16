import { createRouter, createWebHistory } from 'vue-router';
import { api, auth, logout } from './lib/api';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: () => import('./pages/Login.vue'), meta: { public: true, title: 'Masuk' } },
    { path: '/forgot-password', component: () => import('./pages/ForgotPassword.vue'), meta: { public: true, title: 'Lupa Password' } },
    { path: '/reset-password', component: () => import('./pages/ResetPassword.vue'), meta: { public: true, title: 'Reset Password' } },
    {
      path: '/',
      component: () => import('./components/Layout.vue'),
      children: [
        { path: '', component: () => import('./pages/Overview.vue'), meta: { title: 'Ringkasan' } },
        { path: 'articles', component: () => import('./pages/Articles.vue'), meta: { title: 'Artikel & Blog' } },
        { path: 'articles/new', component: () => import('./pages/ArticleForm.vue'), meta: { title: 'Artikel Baru' } },
        { path: 'articles/:id', component: () => import('./pages/ArticleForm.vue'), meta: { title: 'Edit Artikel' } },
        { path: 'services', component: () => import('./pages/Services.vue'), meta: { title: 'Layanan' } },
        { path: 'messages', component: () => import('./pages/Messages.vue'), meta: { title: 'Konsultasi Masuk' } },
        { path: 'newsletter', component: () => import('./pages/Newsletter.vue'), meta: { title: 'Newsletter' } },
        { path: 'settings', component: () => import('./pages/Settings.vue'), meta: { title: 'Pengaturan' } },
        { path: 'account', component: () => import('./pages/Account.vue'), meta: { title: 'Pengaturan Akun' } },
      ],
    },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
});

router.beforeEach(async (to) => {
  document.title = `${(to.meta.title as string) || 'Dashboard'} | Dashboard Albayan`;
  if (to.meta.public) return auth.token && to.path === '/login' ? '/' : true;
  if (!auth.token) return { path: '/login', query: { redirect: to.fullPath } };
  if (!auth.admin) {
    try { auth.admin = await api.me(); } catch { logout(); return '/login'; }
  }
  return true;
});
