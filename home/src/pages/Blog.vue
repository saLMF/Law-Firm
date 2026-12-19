<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api, formatDate, type ArticleSummary } from '../lib/api';
import PageHero from '../components/PageHero.vue';
import PostCard from '../components/PostCard.vue';
import CtaBand from '../components/CtaBand.vue';

const route = useRoute();
const router = useRouter();
const posts = ref<ArticleSummary[]>([]);
const categories = ref<string[]>([]);
const totalPages = ref(1);
const loading = ref(true);
const failed = ref(false);

const newsletterEmail = ref('');
const newsletterMsg = ref('');
const newsletterErr = ref('');
const subscribing = ref(false);

const page = computed(() => Math.max(1, Number(route.query.page) || 1));
const q = computed(() => String(route.query.q || ''));
const category = computed(() => String(route.query.category || ''));
const search = ref(q.value);

const featured = computed(() => (page.value === 1 && !q.value && !category.value && posts.value.length ? posts.value[0] : null));
const gridPosts = computed(() => (featured.value ? posts.value.slice(1) : posts.value));

/* Sliding pill indikator kategori aktif */
const chipsRef = ref<HTMLElement | null>(null);
const pill = ref({ transform: 'translate(0px,0px)', width: '0px', height: '0px', opacity: 0 });
function updatePill() {
  const wrap = chipsRef.value;
  const active = wrap?.querySelector<HTMLElement>('.chip.on');
  if (!wrap || !active) { pill.value.opacity = 0; return; }
  pill.value = {
    transform: `translate(${active.offsetLeft}px,${active.offsetTop}px)`,
    width: `${active.offsetWidth}px`,
    height: `${active.offsetHeight}px`,
    opacity: 1,
  };
}
watch(category, () => nextTick(updatePill));

async function load() {
  loading.value = true; failed.value = false;
  try {
    const res = await api.articles({ page: page.value, q: q.value, category: category.value, limit: 10 });
    posts.value = res.data; totalPages.value = res.totalPages;
  } catch { failed.value = true; } finally { loading.value = false; }
}
const go = (query: Record<string, string | undefined>) =>
  router.push({ path: '/blog', query: Object.fromEntries(Object.entries({ q: q.value, category: category.value, ...query }).filter(([, v]) => v)) });

async function subscribe() {
  newsletterMsg.value = ''; newsletterErr.value = '';
  if (!newsletterEmail.value.trim()) return;
  subscribing.value = true;
  try {
    const res = await api.newsletter(newsletterEmail.value.trim());
    newsletterMsg.value = res.message;
    newsletterEmail.value = '';
  } catch (e: any) {
    newsletterErr.value = e?.message || 'Gagal mendaftar newsletter.';
  } finally {
    subscribing.value = false;
  }
}

onMounted(async () => {
  load();
  window.addEventListener('resize', updatePill);
  try { categories.value = await api.categories(); } catch { /* filter opsional */ }
  nextTick(updatePill);
});
onBeforeUnmount(() => window.removeEventListener('resize', updatePill));
watch(() => route.query, () => { search.value = q.value; load(); });
</script>

<template>
  <PageHero
    kicker="Blog & Wawasan Hukum"
    title="Wawasan Hukum untuk Keputusan yang Lebih Pasti"
    lead="Kumpulan artikel, panduan, dan analisis hukum yang ditulis oleh tim Albayan Madani & Rekan."
    crumb="Blog"
    num="04"
  />
  <section class="section wrap">
    <article v-if="featured && !loading" class="featured-card" data-mount>
      <div class="featured-visual">
        <span class="featured-pill">ARTIKEL PILIHAN</span>
        <div class="featured-num">01</div>
        <div class="featured-sub">Albayan Legal Insights</div>
      </div>
      <div class="featured-body">
        <div class="featured-meta">
          <span class="cat-pill">{{ featured.category }}</span>
          <span>{{ formatDate(featured.publishedAt) }}</span>
        </div>
        <h2>{{ featured.title }}</h2>
        <p>{{ featured.excerpt }}</p>
        <div class="featured-foot">
          <div class="author-mini">
            <span class="author-avatar">AM</span>
            <div>
              <strong>Tim Redaksi Albayan</strong>
              <span>Artikel Pilihan · {{ featured.category }}</span>
            </div>
          </div>
          <RouterLink class="btn" :to="`/blog/${featured.slug}`">Baca Artikel →</RouterLink>
        </div>
      </div>
    </article>

    <div class="toolbar" data-reveal>
      <div v-if="categories.length" ref="chipsRef" class="chips">
        <span class="chip-pill" aria-hidden="true" :style="pill"></span>
        <button class="chip" :class="{ on: !category }" @click="go({ category: undefined, page: undefined })">Semua</button>
        <button v-for="c in categories" :key="c" class="chip" :class="{ on: category === c }" @click="go({ category: c, page: undefined })">{{ c }}</button>
      </div>
      <form class="search" @submit.prevent="go({ q: search.trim(), page: undefined })" role="search">
        <input v-model="search" class="input" type="search" placeholder="Cari artikel hukum…" aria-label="Cari artikel" />
        <button class="btn" type="submit">Cari</button>
      </form>
    </div>

    <div v-if="loading" class="posts"><div v-for="n in 3" :key="n" class="skeleton"></div></div>
    <p v-else-if="failed" class="state">Artikel belum dapat dimuat. Silakan coba lagi nanti.</p>
    <p v-else-if="!posts.length" class="state">Belum ada artikel yang sesuai.</p>
    <TransitionGroup v-else name="post" tag="div" class="posts"><PostCard v-for="p in gridPosts" :key="p.id" :post="p" /></TransitionGroup>

    <div v-if="totalPages > 1" class="pager">
      <button class="btn outline" :disabled="page <= 1" @click="go({ page: String(page - 1) })">← Sebelumnya</button>
      <span>Halaman {{ page }} dari {{ totalPages }}</span>
      <button class="btn outline" :disabled="page >= totalPages" @click="go({ page: String(page + 1) })">Berikutnya →</button>
    </div>

    <div class="newsletter-band" data-reveal>
      <div class="newsletter-copy">
        <div class="hero-kicker">— NEWSLETTER HUKUM</div>
        <h3>Wawasan Hukum, Langsung ke Email Anda</h3>
        <p>Terima artikel dan analisis hukum terbaru dari tim kami. Tanpa spam, dapat berhenti berlangganan kapan saja.</p>
      </div>
      <form class="newsletter-form" @submit.prevent="subscribe">
        <input v-model="newsletterEmail" type="email" required placeholder="Alamat email Anda" aria-label="Alamat email" />
        <button class="btn" type="submit" :disabled="subscribing">{{ subscribing ? 'Mengirim…' : 'Berlangganan →' }}</button>
      </form>
      <p v-if="newsletterMsg" class="newsletter-ok">{{ newsletterMsg }}</p>
      <p v-if="newsletterErr" class="newsletter-err">{{ newsletterErr }}</p>
    </div>
  </section>
  <CtaBand />
</template>
