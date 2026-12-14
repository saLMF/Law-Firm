<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, whatsappLink, type ArticleSummary } from '../lib/api';
import ServiceGrid from '../components/ServiceGrid.vue';
import AboutBlock from '../components/AboutBlock.vue';
import ValuesStrip from '../components/ValuesStrip.vue';
import TeamBlock from '../components/TeamBlock.vue';
import PostCard from '../components/PostCard.vue';
import CtaBand from '../components/CtaBand.vue';

const posts = ref<ArticleSummary[]>([]);
onMounted(async () => {
  try { posts.value = (await api.articles({ limit: 3 })).data; } catch { /* bagian blog disembunyikan */ }
});
</script>

<template>
  <section class="hero">
    <div class="hero-image"></div>
    <div class="wrap hero-inner">
      <div class="hero-copy">
        <div class="eyebrow">LAW FIRM ALBAYAN MADANI & REKAN</div>
        <h1>Solusi Hukum<br />Dengan <em>Integritas,<br />Profesionalisme,</em><br />dan <em>Kepastian</em></h1>
        <p>Kami hadir untuk memberikan layanan hukum yang komprehensif, strategis, dan berorientasi pada penyelesaian terbaik bagi klien.</p>
        <div class="actions">
          <a class="btn" :href="whatsappLink()" target="_blank" rel="noopener">Konsultasi Sekarang <span>→</span></a>
          <RouterLink class="btn outline" to="/layanan">Layanan Kami</RouterLink>
        </div>
      </div>
    </div>
  </section>

  <section class="section wrap">
    <div class="center">
      <div class="eyebrow">LAYANAN KAMI</div>
      <h2>Ruang Lingkup Layanan Hukum</h2>
      <p>Pendampingan hukum untuk kebutuhan individu,<br />perusahaan, dan lembaga.</p>
    </div>
    <ServiceGrid />
  </section>

  <AboutBlock cta />
  <ValuesStrip />

  <section v-if="posts.length" class="section wrap">
    <div class="section-head">
      <div><div class="eyebrow">BLOG</div><h2>Artikel Hukum Terbaru</h2></div>
      <RouterLink class="text-link" to="/blog">Semua artikel →</RouterLink>
    </div>
    <div class="posts"><PostCard v-for="p in posts" :key="p.id" :post="p" /></div>
  </section>

  <TeamBlock />
  <CtaBand />
</template>
