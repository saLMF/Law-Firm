<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api, type ArticleSummary } from '../lib/api';
import PageHero from '../components/PageHero.vue';
import PostCard from '../components/PostCard.vue';

const route = useRoute();
const router = useRouter();
const posts = ref<ArticleSummary[]>([]);
const categories = ref<string[]>([]);
const totalPages = ref(1);
const loading = ref(true);
const failed = ref(false);

const page = computed(() => Math.max(1, Number(route.query.page) || 1));
const q = computed(() => String(route.query.q || ''));
const category = computed(() => String(route.query.category || ''));
const search = ref(q.value);

async function load() {
  loading.value = true; failed.value = false;
  try {
    const res = await api.articles({ page: page.value, q: q.value, category: category.value, limit: 9 });
    posts.value = res.data; totalPages.value = res.totalPages;
  } catch { failed.value = true; } finally { loading.value = false; }
}
const go = (query: Record<string, string | undefined>) =>
  router.push({ path: '/blog', query: Object.fromEntries(Object.entries({ q: q.value, category: category.value, ...query }).filter(([, v]) => v)) });

onMounted(async () => { load(); try { categories.value = await api.categories(); } catch { /* filter opsional */ } });
watch(() => route.query, () => { search.value = q.value; load(); });
</script>

<template>
  <PageHero title="Blog" subtitle="Kumpulan artikel dan wawasan hukum dari tim Albayan Madani & Rekan." />
  <section class="section wrap">
    <div class="toolbar">
      <form class="search" @submit.prevent="go({ q: search.trim(), page: undefined })" role="search">
        <input v-model="search" class="input" type="search" placeholder="Cari artikel…" aria-label="Cari artikel" />
        <button class="btn" type="submit">Cari</button>
      </form>
      <div v-if="categories.length" class="chips">
        <button class="chip" :class="{ on: !category }" @click="go({ category: undefined, page: undefined })">Semua</button>
        <button v-for="c in categories" :key="c" class="chip" :class="{ on: category === c }" @click="go({ category: c, page: undefined })">{{ c }}</button>
      </div>
    </div>

    <div v-if="loading" class="posts"><div v-for="n in 3" :key="n" class="skeleton"></div></div>
    <p v-else-if="failed" class="state">Artikel belum dapat dimuat. Silakan coba lagi nanti.</p>
    <p v-else-if="!posts.length" class="state">Belum ada artikel yang sesuai.</p>
    <div v-else class="posts"><PostCard v-for="p in posts" :key="p.id" :post="p" /></div>

    <div v-if="totalPages > 1" class="pager">
      <button class="btn outline" :disabled="page <= 1" @click="go({ page: String(page - 1) })">← Sebelumnya</button>
      <span>Halaman {{ page }} dari {{ totalPages }}</span>
      <button class="btn outline" :disabled="page >= totalPages" @click="go({ page: String(page + 1) })">Berikutnya →</button>
    </div>
  </section>
</template>
