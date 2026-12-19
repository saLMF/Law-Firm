<script setup lang="ts">
import PageHero from '../components/PageHero.vue';
import AboutBlock from '../components/AboutBlock.vue';
import ValuesStrip from '../components/ValuesStrip.vue';
import TeamBlock from '../components/TeamBlock.vue';
import CtaBand from '../components/CtaBand.vue';

const misi = [
  'Memberikan layanan hukum yang profesional dan berintegritas.',
  'Mengutamakan kepentingan serta kerahasiaan klien.',
  'Menghadirkan solusi hukum yang strategis dan aplikatif.',
  'Mendukung terciptanya kepastian hukum bagi masyarakat.',
];
</script>

<template>
  <PageHero
    kicker="Tentang Kami"
    title="Mitra Strategis dalam Setiap Langkah Hukum"
    lead="Mengenal lebih dekat Law Firm Albayan Madani & Rekan — kantor hukum yang menjunjung integritas, profesionalisme, dan kepastian hukum."
    crumb="Tentang Kami"
    num="01"
  />
  <AboutBlock />

  <section class="section wrap">
    <div class="visi-grid">
      <div class="visi-intro" data-reveal style="--i:0">
        <div class="kicker">— VISI & MISI</div>
        <h2>Arah dan Komitmen Kami</h2>
        <p class="sub">Setiap langkah dan keputusan hukum kami berpijak pada visi yang jelas serta misi yang dijalankan secara konsisten.</p>
      </div>
      <div class="visi-card" data-reveal style="--i:1">
        <div class="visi-label">VISI</div>
        <p>Menjadi kantor hukum yang terpercaya dan menjadi pilihan utama masyarakat dalam memperoleh keadilan dan kepastian hukum.</p>
        <div class="visi-line"></div>
      </div>
      <div class="misi-card" data-reveal style="--i:2">
        <div class="misi-label">MISI</div>
        <ul class="misi-list">
          <li v-for="(item, i) in misi" :key="item" data-reveal :style="{ '--i': i }">
            <span class="misi-check">✓</span>
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>
    </div>
  </section>

  <ValuesStrip />
  <TeamBlock />
  <CtaBand />
</template>
