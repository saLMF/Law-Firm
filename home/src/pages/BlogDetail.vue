<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api, ApiError, formatDate, mediaUrl, whatsappLink, type Article, type ArticleSummary } from '../lib/api';
import CtaBand from '../components/CtaBand.vue';
import PostCard from '../components/PostCard.vue';

const route = useRoute();
const article = ref<Article | null>(null);
const related = ref<ArticleSummary[]>([]);
const loading = ref(true);
const error = ref('');
const copied = ref(false);
const progress = ref(0);
const activeId = ref('');
let spy: IntersectionObserver | null = null;
let raf = 0;

function onScroll() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    progress.value = max > 0 ? Math.min(1, window.scrollY / max) : 0;
  });
}

function assignHeadingIdsAndSpy() {
  spy?.disconnect();
  const heads = [...document.querySelectorAll<HTMLElement>('.prose h2, .prose h3')].filter((h) => h.textContent?.trim());
  heads.forEach((h, i) => { h.id = `sec-${i + 1}`; });
  activeId.value = heads[0]?.id ?? '';
  if (!heads.length || typeof IntersectionObserver === 'undefined') return;
  spy = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) activeId.value = e.target.id;
    },
    { rootMargin: '-30% 0px -65% 0px', threshold: 0 },
  );
  heads.forEach((h) => spy!.observe(h));
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  cancelAnimationFrame(raf);
  spy?.disconnect();
});

const toc = computed(() => {
  if (!article.value?.content) return [];
  const matches = [...article.value.content.matchAll(/<h[23][^>]*>(.*?)<\/h[23]>/gi)];
  return matches.map((m, i) => ({
    id: `sec-${i + 1}`,
    text: m[1].replace(/<[^>]+>/g, '').trim(),
  })).filter((x) => x.text);
});

function shareWhatsApp() {
  if (!article.value) return;
  const text = `${article.value.title} — ${window.location.href}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2200);
  } catch { /* ignore */ }
}

async function load(slug: string) {
  loading.value = true; error.value = '';
  try {
    article.value = await api.article(slug);
    document.title = `${article.value.title} | Albayan Madani & Rekan`;
    await nextTick();
    assignHeadingIdsAndSpy();
    const res = await api.articles({ limit: 4 });
    related.value = res.data.filter((p) => p.slug !== slug).slice(0, 3);
  } catch (e) {
    article.value = null;
    error.value = e instanceof ApiError && e.status === 404 ? 'Artikel tidak ditemukan.' : 'Artikel belum dapat dimuat.';
  } finally { loading.value = false; }
}
watch(() => route.params.slug, (s) => s && load(String(s)), { immediate: true });
</script>

<template>
  <section class="section wrap">
    <div v-if="loading" class="skeleton" style="max-width:960px;margin:auto;min-height:360px"></div>
    <div v-else-if="error" class="state">
      <p>{{ error }}</p>
      <RouterLink class="text-link" to="/blog">← Kembali ke Blog</RouterLink>
    </div>
    <template v-else-if="article">
      <div class="read-progress" :style="{ transform: `scaleX(${progress})` }" aria-hidden="true"></div>
      <div class="detail-crumb" data-mount>
        <RouterLink to="/">Beranda</RouterLink> / <RouterLink to="/blog">Blog</RouterLink> / <span>{{ article.category }}</span>
      </div>
      <span class="cat-pill" style="margin-bottom:10px;display:inline-block">{{ article.category }}</span>
      <h1 class="detail-title">{{ article.title }}</h1>
      <div class="meta" style="margin-top:10px">
        <span>{{ article.author?.name || 'Tim Redaksi Albayan' }}</span>
        <span>·</span>
        <span>{{ formatDate(article.publishedAt) }}</span>
      </div>
      <div class="share-bar">
        <span class="share-label">Bagikan:</span>
        <button type="button" class="share-btn" @click="shareWhatsApp">WhatsApp</button>
        <button type="button" class="share-btn" @click="copyLink">{{ copied ? 'Tersalin ✓' : 'Salin Tautan' }}</button>
      </div>

      <div class="detail-layout">
        <article class="detail-main">
          <img v-if="article.coverImage" class="cover" :src="mediaUrl(article.coverImage)" :alt="article.title" />
          <div class="prose" v-html="article.content"></div>
          <p class="disclaimer">Artikel ini bersifat informasi umum dan bukan nasihat hukum. Untuk kasus Anda, <a :href="whatsappLink()" target="_blank" rel="noopener" style="color:var(--red)">hubungi kami</a> untuk konsultasi.</p>
        </article>

        <aside class="detail-side">
          <div v-if="toc.length" class="side-card">
            <div class="side-title">DAFTAR ISI</div>
            <ul class="toc-list">
              <li v-for="item in toc" :key="item.id"><a :href="`#${item.id}`" :class="{ active: activeId === item.id }">{{ item.text }}</a></li>
            </ul>
          </div>

          <div class="side-card">
            <div class="side-title">PENULIS</div>
            <div class="author-mini" style="margin-top:10px">
              <span class="author-avatar">AM</span>
              <div>
                <strong>{{ article.author?.name || 'Tim Redaksi Albayan' }}</strong>
                <span>Albayan Madani & Rekan</span>
              </div>
            </div>
            <p class="side-desc">Menyajikan analisis hukum praktis dan edukatif bagi masyarakat serta pelaku usaha.</p>
          </div>

          <div class="side-cta">
            <div class="hero-kicker">— BUTUH PENDAMPINGAN HUKUM?</div>
            <h3>Konsultasikan perkara Anda kepada tim kami.</h3>
            <a class="btn" :href="whatsappLink()" target="_blank" rel="noopener">Konsultasi Sekarang →</a>
          </div>
        </aside>
      </div>

      <section v-if="related.length" class="related-sec">
        <div class="sec-row" data-reveal>
          <div>
            <div class="kicker">— ARTIKEL TERKAIT</div>
            <h2>Baca Juga</h2>
          </div>
          <RouterLink class="text-link" to="/blog">Lihat Semua Artikel →</RouterLink>
        </div>
        <div class="posts"><PostCard v-for="(p, i) in related" :key="p.id" :post="p" data-reveal :style="{ '--i': i }" /></div>
      </section>
    </template>
  </section>
  <CtaBand />
</template>
