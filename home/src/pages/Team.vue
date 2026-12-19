<script setup lang="ts">
import PageHero from '../components/PageHero.vue';
import TeamBlock from '../components/TeamBlock.vue';
import CtaBand from '../components/CtaBand.vue';
import { whatsappLink } from '../lib/api';

const profiles = [
  {
    initials: 'AF',
    badge: 'Managing Partner',
    name: 'Ahmad Fauzan, S.H., M.H.',
    role: 'MANAGING PARTNER',
    focus: ['Litigasi & Penyelesaian Sengketa', 'Hukum Pidana'],
    tone: 'charcoal',
  },
  {
    initials: 'NR',
    badge: 'Partner',
    name: 'Nadia Rahmawati, S.H.',
    role: 'PARTNER',
    focus: ['Korporasi & Bisnis', 'Kontrak & Kepatuhan'],
    tone: 'red',
  },
  {
    initials: 'RP',
    badge: 'Senior Associate',
    name: 'Rizky Pratama, S.H., M.Kn.',
    role: 'SENIOR ASSOCIATE',
    focus: ['Hukum Perdata', 'Pertanahan & Waris'],
    tone: 'gold',
  },
  {
    initials: 'SA',
    badge: 'Associate',
    name: 'Siti Aisyah, S.H.',
    role: 'ASSOCIATE',
    focus: ['Hukum Keluarga', 'Pendampingan Klien'],
    tone: 'navy',
  },
];

const principles = [
  { num: '01', title: 'Komunikasi Transparan', desc: 'Klien memperoleh informasi yang jelas mengenai perkembangan dan pilihan langkah hukum.' },
  { num: '02', title: 'Kerahasiaan Terjaga', desc: 'Setiap informasi dan dokumen klien diperlakukan dengan penuh tanggung jawab.' },
  { num: '03', title: 'Strategi yang Terukur', desc: 'Setiap langkah disusun berdasarkan analisis fakta, bukti, dan dasar hukum yang kuat.' },
  { num: '04', title: 'Berorientasi Solusi', desc: 'Fokus kami adalah penyelesaian terbaik yang efektif dan dapat dijalankan.' },
];
</script>

<template>
  <PageHero
    kicker="Tim Profesional"
    title="Didukung Profesional Hukum yang Berpengalaman"
    lead="Tim kami menggabungkan pemahaman hukum yang mendalam dengan pendekatan yang praktis dan berorientasi pada kebutuhan klien."
    crumb="Tim Profesional"
    num="03"
  />
  <TeamBlock />

  <section class="section wrap">
    <div class="sec-head">
      <div class="kicker">PROFIL TIM</div>
    </div>
    <div class="team-grid">
      <article v-for="(p, i) in profiles" :key="p.initials" class="team-card" data-reveal :style="{ '--i': i }">
        <div class="team-card-top" :class="`tone-${p.tone}`">
          <div class="team-initials">{{ p.initials }}</div>
          <span class="team-badge">{{ p.badge }}</span>
        </div>
        <div class="team-card-body">
          <h3>{{ p.name }}</h3>
          <div class="team-role">{{ p.role }}</div>
          <div class="team-focus-label">FOKUS PRAKTIK</div>
          <ul class="team-focus-list">
            <li v-for="f in p.focus" :key="f">{{ f }}</li>
          </ul>
          <a class="text-link" :href="whatsappLink()" target="_blank" rel="noopener">Konsultasi →</a>
        </div>
      </article>
    </div>
    <p class="team-note">*Nama dan profil merupakan placeholder untuk keperluan desain dan dapat disesuaikan dengan data firma.</p>
  </section>

  <section class="section wrap">
    <div class="sec-head center">
      <div class="kicker">— PRINSIP KERJA</div>
      <h2>Cara Kami Mendampingi Klien</h2>
    </div>
    <div class="step-grid">
      <article v-for="(s, i) in principles" :key="s.num" class="step-card" data-reveal :style="{ '--i': i }">
        <div class="step-num">{{ s.num }} <span>—</span></div>
        <h3>{{ s.title }}</h3>
        <p>{{ s.desc }}</p>
      </article>
    </div>
  </section>

  <CtaBand />
</template>
