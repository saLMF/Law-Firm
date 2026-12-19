<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, auth, SITE_URL, type Article, type Service, type Stats } from '../lib/api';
import Icon from '../components/Icon.vue';

const stats = ref<Stats | null>(null);
const articles = ref<Article[]>([]);
const services = ref<Service[]>([]);
const error = ref('');

onMounted(async () => {
  const [s, a, sv] = await Promise.allSettled([
    api.stats(),
    api.articles({ limit: 100 }),
    api.services(),
  ]);
  if (s.status === 'fulfilled') stats.value = s.value; else error.value = (s.reason as Error).message;
  if (a.status === 'fulfilled') articles.value = a.value.data;
  if (sv.status === 'fulfilled') services.value = sv.value;
});

const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const totalArticles = computed(() => stats.value?.articles.total ?? (stats.value ? stats.value.articles.published + stats.value.articles.draft : 0));
const activeServices = computed(() => services.value.filter((s) => s.isActive).length);
const latestArticles = computed(() => articles.value.slice(0, 5));
const latestMessages = computed(() => (stats.value?.latestMessages ?? []).slice(0, 4));
const unread = computed(() => stats.value?.messages.unread ?? 0);

const categories = computed(() => {
  // Agregasi dari /admin/stats (seluruh artikel); hitung lokal hanya fallback
  // bila backend lama belum mengirimnya.
  const fromStats = stats.value?.categories;
  if (fromStats?.length) return fromStats.slice(0, 5);
  const map = new Map<string, number>();
  for (const a of articles.value) {
    const key = a.category?.trim() || 'Umum';
    map.set(key, (map.get(key) || 0) + 1);
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));
});
const maxCategory = computed(() => Math.max(1, ...categories.value.map((c) => c.count)));
const catColors = ['#bd101b', '#a77a29', '#8a6a2f', '#b5651d', '#6b6b72'];

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'baru saja';
  if (min < 60) return `${min} mnt lalu`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}
const initialsOf = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const avatarColors = ['#bd101b', '#a77a29', '#2f3e46', '#7a3b2e', '#3f5d4e'];
const badgeColors = ['#2b2b2e', '#bd101b', '#8a6a2f', '#4a2c2c', '#2f3e46'];
const shortDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
</script>

<template>
  <div v-if="error" class="alert bad">{{ error }}</div>

  <section class="hero">
    <div class="hero-copy">
      <div class="eyebrow">Ringkasan Dashboard</div>
      <h2>Selamat datang kembali, {{ auth.admin?.name?.split(' ')[0] || 'Admin' }}</h2>
      <p>Berikut ringkasan performa website Albayan Madani &amp; Rekan per {{ today }}.</p>
    </div>
    <div class="hero-actions">
      <a class="btn glass" :href="SITE_URL" target="_blank" rel="noopener">Lihat Website <Icon name="external" :size="15" /></a>
      <RouterLink class="btn light" to="/articles/new">Tulis Artikel Baru <Icon name="arrow" :size="15" /></RouterLink>
    </div>
  </section>

  <div class="stat-grid">
    <div class="stat-card">
      <div class="stat-icon red"><Icon name="file" :size="18" /></div>
      <div class="label">Total Artikel</div>
      <div class="value">{{ totalArticles }}</div>
      <div class="foot"><span class="chip ok">▲ {{ stats?.articles.thisMonth ?? 0 }} baru</span> bulan ini</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon gold"><Icon name="briefcase" :size="18" /></div>
      <div class="label">Layanan Hukum</div>
      <div class="value">{{ stats?.services ?? services.length }}</div>
      <div class="foot"><span class="chip ok">{{ activeServices }} aktif</span> ditampilkan</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon pink"><Icon name="chat" :size="18" /></div>
      <div class="label">Permintaan Konsultasi</div>
      <div class="value">{{ stats?.messages.total ?? 0 }}</div>
      <div class="foot"><span class="chip warn">{{ unread }} baru</span> perlu respons</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon gray"><Icon name="mail" :size="18" /></div>
      <div class="label">Pelanggan Newsletter</div>
      <div class="value">{{ stats?.newsletter ?? 0 }}</div>
      <div class="foot"><span class="chip">Tersimpan</span> daftar email</div>
    </div>
  </div>

  <div class="dash-grid single">
    <div class="card">
      <div class="card-head">
        <div><h3>Kategori Artikel</h3><div class="sub">Berdasarkan seluruh artikel</div></div>
      </div>
      <p v-if="!categories.length" class="empty">Belum ada artikel.</p>
      <div v-for="(c, i) in categories" :key="c.name" class="cat-row">
        <div class="top"><span>{{ c.name }}</span><span>{{ c.count }} artikel</span></div>
        <div class="track"><i :style="{ width: (c.count / maxCategory) * 100 + '%', background: catColors[i % catColors.length] }"></i></div>
      </div>
    </div>
  </div>

  <div class="dash-grid">
    <div class="card">
      <div class="card-head">
        <div><h3>Artikel Terbaru</h3><div class="sub">Artikel yang baru diterbitkan atau diperbarui</div></div>
        <RouterLink class="link-red" to="/articles">Lihat Semua <Icon name="arrow" :size="14" /></RouterLink>
      </div>
      <p v-if="!latestArticles.length" class="empty">Belum ada artikel.</p>
      <table v-else class="mini-table">
        <thead><tr><th>Artikel</th><th>Kategori</th><th>Status</th><th>Tanggal</th></tr></thead>
        <tbody>
          <tr v-for="(a, i) in latestArticles" :key="a.id">
            <td>
              <div class="art-cell">
                <span class="num-badge" :style="{ background: badgeColors[i % badgeColors.length] }">{{ String(i + 1).padStart(2, '0') }}</span>
                <div class="art-title">
                  <RouterLink :to="`/articles/${a.id}`"><b>{{ a.title }}</b></RouterLink>
                  <span>Tim Redaksi</span>
                </div>
              </div>
            </td>
            <td><span class="cat-pill">{{ a.category }}</span></td>
            <td><span class="pill" :class="a.status === 'published' ? 'ok' : 'warn'">{{ a.status === 'published' ? 'Terbit' : 'Draf' }}</span></td>
            <td class="muted-cell">{{ shortDate(a.publishedAt || a.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card">
      <div class="card-head">
        <div><h3>Konsultasi Terbaru</h3><div class="sub">{{ unread }} permintaan menunggu respons</div></div>
        <RouterLink class="link-red" to="/messages">Lihat Semua <Icon name="arrow" :size="14" /></RouterLink>
      </div>
      <p v-if="!latestMessages.length" class="empty">Belum ada konsultasi.</p>
      <RouterLink v-for="(m, i) in latestMessages" :key="m.id" to="/messages" class="cons-row">
        <span class="avatar" :style="{ background: avatarColors[i % avatarColors.length] }">{{ initialsOf(m.name) }}</span>
        <span class="who"><b>{{ m.name }}</b><span>{{ m.subject || m.message }}</span></span>
        <span class="time">{{ timeAgo(m.createdAt) }}</span>
      </RouterLink>
    </div>
  </div>

  <div class="section-head">
    <div>
      <h2>Layanan Hukum</h2>
      <div class="sub">Status publikasi setiap bidang praktik yang tampil di halaman Beranda &amp; Layanan.</div>
    </div>
    <RouterLink class="link-red" to="/services">Kelola Layanan <Icon name="arrow" :size="14" /></RouterLink>
  </div>
  <p v-if="!services.length" class="card empty">Belum ada layanan.</p>
  <div v-else class="service-grid">
    <RouterLink v-for="(s, i) in services.slice(0, 5)" :key="s.id" to="/services" class="service-card">
      <div class="top">
        <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
        <span class="chip" :class="s.isActive ? 'ok' : 'warn'">{{ s.isActive ? 'Aktif' : 'Nonaktif' }}</span>
      </div>
      <h4>{{ s.title }}</h4>
      <div class="foot"><span>{{ s.description }}</span><Icon name="arrow" :size="14" /></div>
    </RouterLink>
  </div>
</template>
