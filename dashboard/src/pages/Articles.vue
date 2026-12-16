<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api, formatDate, type Article, type Stats } from '../lib/api';
import Icon from '../components/Icon.vue';

const route = useRoute();
const rows = ref<Article[]>([]);
const page = ref(1);
const total = ref(0);
const totalPages = ref(1);
const q = ref(typeof route.query.q === 'string' ? route.query.q : '');
const status = ref('');
const category = ref('');
const loading = ref(true);
const error = ref('');
const stats = ref<Stats | null>(null);
const categories = ref<string[]>([]);
const limit = 10;

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const r = await api.articles({ page: page.value, q: q.value, status: status.value, category: category.value, limit });
    rows.value = r.data;
    totalPages.value = r.totalPages;
    total.value = r.total;
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
}
const search = () => { page.value = 1; load(); };
function setCategory(c: string) { category.value = c; search(); }
function go(p: number) { page.value = p; load(); }

async function remove(a: Article) {
  if (!confirm(`Hapus artikel "${a.title}"? Tindakan ini tidak dapat dibatalkan.`)) return;
  try { await api.deleteArticle(a.id); await load(); } catch (e) { error.value = (e as Error).message; }
}

const pageList = computed(() => {
  const t = totalPages.value;
  if (t <= 7) return Array.from({ length: t }, (_, i) => i + 1);
  const s = Math.max(1, Math.min(page.value - 2, t - 4));
  return Array.from({ length: Math.min(5, t) }, (_, i) => s + i);
});

function exportData() {
  const header = ['Judul', 'Kategori', 'Status', 'Tanggal Terbit', 'Slug'];
  const lines = rows.value.map((a) => [a.title, a.category, a.status === 'published' ? 'Terbit' : 'Draf', a.publishedAt ? formatDate(a.publishedAt) : '', a.slug]);
  const csv = [header, ...lines].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `artikel-albayan-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const badgeColors = ['#2b2b2e', '#bd101b', '#8a6a2f', '#4a2c2c', '#2f3e46', '#6b2d2d', '#a77a29', '#232326', '#7a3b2e', '#3f5d4e'];

onMounted(async () => {
  load();
  try { stats.value = await api.stats(); } catch { /* abaikan */ }
  try {
    const r = await api.articles({ limit: 100 });
    categories.value = [...new Set(r.data.map((a) => a.category).filter(Boolean))];
  } catch { /* abaikan */ }
});
</script>

<template>
  <div class="page-hero">
    <div>
      <h2>Kelola Artikel &amp; Blog</h2>
      <p>Kelola koleksi artikel hukum yang tampil di halaman Blog dan Beranda website.</p>
    </div>
    <div class="page-actions">
      <button class="btn ghost round" @click="exportData"><Icon name="download" :size="15" /> Ekspor Data</button>
      <RouterLink class="btn round" to="/articles/new"><Icon name="plus" :size="15" /> Tulis Artikel</RouterLink>
    </div>
  </div>

  <div class="stat-grid">
    <div class="stat-card">
      <div class="stat-icon red"><Icon name="file" :size="18" /></div>
      <div class="label">Total Artikel</div>
      <div class="value">{{ stats?.articles.total ?? 0 }}</div>
      <div class="foot"><span class="chip ok">▲ {{ stats?.articles.thisMonth ?? 0 }} baru</span> bulan ini</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon gray"><Icon name="trend" :size="18" /></div>
      <div class="label">Artikel Terbit</div>
      <div class="value">{{ stats?.articles.published ?? 0 }}</div>
      <div class="foot">{{ stats && stats.articles.total ? Math.round((stats.articles.published / stats.articles.total) * 100) : 0 }}% dari total artikel</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon gold"><Icon name="file" :size="18" /></div>
      <div class="label">Draf</div>
      <div class="value">{{ stats?.articles.draft ?? 0 }}</div>
      <div class="foot"><span class="chip warn">Menunggu</span> ditinjau</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon pink"><Icon name="book" :size="18" /></div>
      <div class="label">Kategori</div>
      <div class="value">{{ categories.length }}</div>
      <div class="foot">Bidang hukum terdaftar</div>
    </div>
  </div>

  <div class="filter-row">
    <form class="search-pill" @submit.prevent="search">
      <Icon name="search" :size="16" />
      <input v-model="q" type="search" placeholder="Cari judul artikel, kategori, atau penulis..." />
    </form>
    <div class="filter-chips">
      <button class="chip-filter" :class="{ on: !category }" @click="setCategory('')">Semua</button>
      <button v-for="c in categories" :key="c" class="chip-filter" :class="{ on: category === c }" @click="setCategory(c)">{{ c }}</button>
      <select v-model="status" class="select" style="width: auto; border-radius: 999px; padding: 8px 14px" @change="search">
        <option value="">Semua status</option>
        <option value="published">Terbit</option>
        <option value="draft">Draf</option>
      </select>
    </div>
  </div>

  <div v-if="error" class="alert bad">{{ error }}</div>

  <div class="list-card">
    <div class="list-head">
      <div><h3>Daftar Artikel</h3><div class="sub">Diurutkan berdasarkan tanggal terbaru</div></div>
      <span class="count">{{ rows.length }} dari {{ total }} artikel</span>
    </div>
    <div class="tbl">
      <table class="art-table">
        <thead>
          <tr><th>Artikel</th><th>Kategori</th><th>Tanggal</th><th>Status</th><th style="text-align:right">Aksi</th></tr>
        </thead>
        <tbody>
          <tr v-if="loading"><td colspan="5" class="empty">Memuat…</td></tr>
          <tr v-else-if="!rows.length"><td colspan="5" class="empty">Belum ada artikel.</td></tr>
          <tr v-for="(a, i) in rows" :key="a.id">
            <td>
              <div class="art-cell">
                <span class="num-badge" :style="{ background: badgeColors[i % badgeColors.length] }">{{ String((page - 1) * limit + i + 1).padStart(2, '0') }}</span>
                <div class="art-title">
                  <RouterLink :to="`/articles/${a.id}`"><b>{{ a.title }}</b></RouterLink>
                  <span>Tim Redaksi · {{ a.excerpt ? a.excerpt.slice(0, 48) : 'Tanpa ringkasan' }}</span>
                </div>
              </div>
            </td>
            <td><span class="cat-pill">{{ a.category }}</span></td>
            <td class="muted-cell">{{ a.publishedAt ? new Date(a.publishedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—' }}</td>
            <td><span class="pill" :class="a.status === 'published' ? 'ok' : 'warn'">{{ a.status === 'published' ? 'Terbit' : 'Draf' }}</span></td>
            <td class="actions">
              <RouterLink class="btn ghost sm" :to="`/articles/${a.id}`">Edit</RouterLink>
              <button class="btn danger sm" @click="remove(a)">Hapus</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="pagination">
      <span>Menampilkan {{ rows.length ? (page - 1) * limit + 1 : 0 }}–{{ (page - 1) * limit + rows.length }} dari {{ total }} artikel</span>
      <div class="pages">
        <button :disabled="page <= 1" @click="go(page - 1)">‹</button>
        <button v-for="p in pageList" :key="p" :class="{ on: p === page }" @click="go(p)">{{ p }}</button>
        <button :disabled="page >= totalPages" @click="go(page + 1)">›</button>
      </div>
    </div>
  </div>
</template>
