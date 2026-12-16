<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';
import { api, auth, logout, SITE_URL } from '../lib/api';
import Icon from './Icon.vue';

const router = useRouter();
const route = useRoute();
const unread = ref(0);
const articleCount = ref(0);
const newsletterCount = ref(0);
const search = ref('');

const title = computed(() => (route.meta.title as string) || 'Dashboard');
const initials = computed(() =>
  (auth.admin?.name || 'Admin')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase(),
);
const updatedAt = new Date().toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

async function refreshCounts() {
  try {
    const s = await api.stats();
    unread.value = s.messages.unread;
    articleCount.value = s.articles.total ?? s.articles.published + s.articles.draft;
    newsletterCount.value = s.newsletter ?? 0;
  } catch {
    /* abaikan */
  }
}
onMounted(refreshCounts);
router.afterEach(refreshCounts);

const isActive = (path: string) => (path === '/' ? route.path === '/' : route.path.startsWith(path));
const signOut = () => { logout(); router.push('/login'); };
function doSearch() {
  const q = search.value.trim();
  router.push({ path: '/articles', query: q ? { q } : {} });
  search.value = '';
}
</script>

<template>
  <div class="app">
    <aside class="sidebar">
      <div class="brand">
        <img src="/logo.png" alt="" />
        <span class="name">ALBAYAN<small>LEGAL CMS</small></span>
      </div>

      <nav>
        <div class="nav-group">
          <span class="nav-label">Menu Utama</span>
          <RouterLink to="/" class="nav-item" :class="{ active: isActive('/') }"><Icon name="grid" /> Ringkasan</RouterLink>
          <RouterLink to="/articles" class="nav-item" :class="{ active: isActive('/articles') }">
            <Icon name="file" /> Artikel &amp; Blog <span v-if="articleCount" class="nav-badge">{{ articleCount }}</span>
          </RouterLink>
          <RouterLink to="/services" class="nav-item" :class="{ active: isActive('/services') }"><Icon name="briefcase" /> Layanan</RouterLink>
        </div>

        <div class="nav-group">
          <span class="nav-label">Interaksi</span>
          <RouterLink to="/messages" class="nav-item" :class="{ active: isActive('/messages') }">
            <Icon name="chat" /> Konsultasi Masuk <span v-if="unread" class="nav-badge">{{ unread }}</span>
          </RouterLink>
          <RouterLink to="/newsletter" class="nav-item" :class="{ active: isActive('/newsletter') }">
            <Icon name="mail" /> Newsletter <span v-if="newsletterCount" class="nav-badge">{{ newsletterCount }}</span>
          </RouterLink>
        </div>

        <div class="nav-group">
          <span class="nav-label">Sistem</span>
          <RouterLink to="/settings" class="nav-item" :class="{ active: isActive('/settings') }"><Icon name="settings" /> Pengaturan</RouterLink>
        </div>
      </nav>

      <div class="sidebar-help">
        <b>PUSAT BANTUAN</b>
        <p>Butuh panduan mengelola konten website?</p>
        <a :href="SITE_URL" target="_blank" rel="noopener">Buka Website <Icon name="arrow" :size="14" /></a>
      </div>

      <div class="sidebar-user">
        <RouterLink to="/account" class="user-link" title="Pengaturan akun">
          <span class="avatar">{{ initials }}</span>
          <span class="info"><b>{{ auth.admin?.name || 'Admin' }}</b><span>Administrator</span></span>
        </RouterLink>
        <button class="icon-btn dark" title="Keluar" @click="signOut"><Icon name="logout" :size="16" /></button>
      </div>
    </aside>

    <div class="content">
      <header class="topbar">
        <div class="page-title">
          <h1>{{ title }}</h1>
          <div class="crumb">Dashboard / {{ title }}</div>
        </div>
        <div class="topbar-actions">
          <form class="topbar-search" @submit.prevent="doSearch">
            <Icon name="search" :size="16" />
            <input v-model="search" type="search" placeholder="Cari artikel..." />
          </form>
          <RouterLink to="/account" class="top-admin" title="Pengaturan akun"><span class="avatar">{{ initials }}</span><span>{{ auth.admin?.name?.split(' ')[0] || 'Admin' }}</span></RouterLink>
          <RouterLink to="/messages" class="icon-btn" title="Konsultasi masuk"><Icon name="bell" :size="17" /><span v-if="unread" class="dot"></span></RouterLink>
          <a class="btn website" :href="SITE_URL" target="_blank" rel="noopener">Lihat Website <Icon name="external" :size="14" /></a>
        </div>
      </header>

      <main class="main"><RouterView :key="route.fullPath" /></main>

      <footer class="app-footer">
        <span>© 2026 Albayan Legal CMS · Dashboard internal Law Firm Albayan Madani &amp; Rekan</span>
        <span>Terakhir diperbarui: {{ updatedAt }} WIB</span>
      </footer>
    </div>
  </div>
</template>
