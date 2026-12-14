<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, formatDate, type Article } from '../lib/api';
import Pager from '../components/Pager.vue';

const rows = ref<Article[]>([]);
const page = ref(1);
const totalPages = ref(1);
const q = ref('');
const status = ref('');
const loading = ref(true);
const error = ref('');

async function load() {
  loading.value = true; error.value = '';
  try {
    const r = await api.articles({ page: page.value, q: q.value, status: status.value, limit: 10 });
    rows.value = r.data; totalPages.value = r.totalPages;
  } catch (e) { error.value = (e as Error).message; } finally { loading.value = false; }
}
const search = () => { page.value = 1; load(); };
async function remove(a: Article) {
  if (!confirm(`Hapus artikel "${a.title}"? Tindakan ini tidak dapat dibatalkan.`)) return;
  try { await api.deleteArticle(a.id); await load(); } catch (e) { error.value = (e as Error).message; }
}
onMounted(load);
</script>

<template>
  <div class="head"><h1>Artikel</h1><RouterLink class="btn" to="/articles/new">+ Artikel Baru</RouterLink></div>
  <form class="filters" @submit.prevent="search">
    <input v-model="q" class="input" type="search" placeholder="Cari judul…" />
    <select v-model="status" class="select" @change="search"><option value="">Semua status</option><option value="published">Terbit</option><option value="draft">Draft</option></select>
    <button class="btn ghost">Cari</button>
  </form>
  <div v-if="error" class="alert bad">{{ error }}</div>
  <div class="tbl">
    <table>
      <thead><tr><th>Judul</th><th>Kategori</th><th>Status</th><th>Terbit</th><th></th></tr></thead>
      <tbody>
        <tr v-if="loading"><td colspan="5" class="empty">Memuat…</td></tr>
        <tr v-else-if="!rows.length"><td colspan="5" class="empty">Belum ada artikel.</td></tr>
        <tr v-for="a in rows" :key="a.id">
          <td><RouterLink :to="`/articles/${a.id}`"><b>{{ a.title }}</b></RouterLink></td>
          <td>{{ a.category }}</td>
          <td><span class="pill" :class="a.status === 'published' ? 'ok' : 'warn'">{{ a.status === 'published' ? 'Terbit' : 'Draft' }}</span></td>
          <td>{{ formatDate(a.publishedAt) }}</td>
          <td class="actions"><RouterLink class="btn ghost sm" :to="`/articles/${a.id}`">Edit</RouterLink><button class="btn danger sm" @click="remove(a)">Hapus</button></td>
        </tr>
      </tbody>
    </table>
  </div>
  <Pager :page="page" :total-pages="totalPages" @go="(p) => { page = p; load(); }" />
</template>
