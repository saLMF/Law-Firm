<script setup lang="ts">
import PageHero from '../components/PageHero.vue';
import ServiceGrid from '../components/ServiceGrid.vue';
import CtaBand from '../components/CtaBand.vue';

const steps = [
  { num: '01', title: 'Konsultasi Awal', desc: 'Memahami permasalahan, kebutuhan, dan tujuan klien secara menyeluruh.' },
  { num: '02', title: 'Analisis & Kajian Hukum', desc: 'Menelaah fakta, bukti, dan dasar hukum yang relevan atas perkara.' },
  { num: '03', title: 'Penyusunan Strategi', desc: 'Merumuskan langkah hukum yang tepat, terukur, dan berorientasi solusi.' },
  { num: '04', title: 'Pendampingan & Penyelesaian', desc: 'Mendampingi klien hingga perkara selesai dengan komunikasi transparan.' },
];
</script>

<template>
  <PageHero
    kicker="Layanan Kami"
    title="Solusi Hukum yang Komprehensif & Terukur"
    lead="Pendampingan hukum untuk individu, pelaku usaha, dan lembaga — dari konsultasi awal hingga penyelesaian perkara."
    crumb="Layanan"
    num="02"
  />
  <section class="section wrap">
    <div class="sec-head center" data-reveal>
      <div class="kicker">— RUANG LINGKUP LAYANAN</div>
      <h2>Lima Bidang Praktik Utama</h2>
      <p class="sub">Kami mendampingi klien di setiap tahap dengan pemahaman hukum yang mendalam, pendekatan strategis, dan komunikasi yang transparan.</p>
    </div>
    <ServiceGrid three />
  </section>

  <section class="section wrap">
    <div class="sec-head center" data-reveal>
      <div class="kicker">— PROSES KERJA KAMI</div>
      <h2>Langkah Pendampingan yang Jelas</h2>
    </div>
    <div class="step-grid">
      <article v-for="(s, i) in steps" :key="s.num" class="step-card" data-reveal :style="{ '--i': i }">
        <div class="step-num">{{ s.num }} <span>—</span></div>
        <h3>{{ s.title }}</h3>
        <p>{{ s.desc }}</p>
      </article>
    </div>
  </section>

  <CtaBand />
</template>
