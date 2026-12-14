<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api, ApiError, formatDate, mediaUrl, whatsappLink, type Article } from '../lib/api';
import CtaBand from '../components/CtaBand.vue';

const route = useRoute();
const article = ref<Article | null>(null);
const loading = ref(true);
const error = ref('');

async function load(slug: string) {
  loading.value = true; error.value = '';
  try {
    article.value = await api.article(slug);
    document.title = `${article.value.title} | Albayan Madani & Rekan`;
  } catch (e) {
    article.value = null;
    error.value = e instanceof ApiError && e.status === 404 ? 'Artikel tidak ditemukan.' : 'Artikel belum dapat dimuat.';
  } finally { loading.value = false; }
}
watch(() => route.params.slug, (s) => s && load(String(s)), { immediate: true });
</script>

<template>
  <section class="section wrap">
    <div v-if="loading" class="skeleton" style="max-width:780px;margin:auto;min-height:360px"></div>
    <div v-else-if="error" class="state">
      <p>{{ error }}</p>
      <RouterLink class="text-link" to="/blog">← Kembali ke Blog</RouterLink>
    </div>
    <article v-else-if="article" class="article">
      <RouterLink class="text-link" to="/blog" style="margin:0 0 14px">← Kembali ke Blog</RouterLink>
      <h1 style="font-size:clamp(28px,3.4vw,42px);letter-spacing:-1px;font-weight:700">{{ article.title }}</h1>
      <div class="meta">{{ article.category.toUpperCase() }} · {{ formatDate(article.publishedAt) }}</div>
      <img v-if="article.coverImage" class="cover" :src="mediaUrl(article.coverImage)" :alt="article.title" style="margin-top:22px" />
      <!-- konten dibersihkan (sanitize-html) di backend sebelum disimpan -->
      <div class="prose" v-html="article.content"></div>
      <p class="disclaimer">Artikel ini bersifat informasi umum dan bukan nasihat hukum. Untuk kasus Anda, <a :href="whatsappLink()" target="_blank" rel="noopener" style="color:var(--red)">hubungi kami</a> untuk konsultasi.</p>
    </article>
  </section>
  <CtaBand />
</template>
