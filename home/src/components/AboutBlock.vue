<script setup lang="ts">
import { RouterLink } from 'vue-router';
defineProps<{ cta?: boolean }>();
</script>

<template>
  <section class="wrap section about" data-reveal>
    <img class="office" src="/assets/office.webp" alt="Visual konseptual kantor, bukan foto kantor aktual" />
    <div>
      <div class="eyebrow">TENTANG KAMI</div>
      <h2>Law Firm Albayan Madani & Rekan</h2>
      <p>Kantor hukum yang berkomitmen memberikan layanan hukum profesional, terpercaya, dan berorientasi pada keadilan. Kami hadir sebagai mitra strategis dalam menghadapi berbagai permasalahan hukum, baik bagi individu, pelaku usaha, maupun lembaga.</p>
      <RouterLink v-if="cta" class="btn" to="/tentang">Kenali Kami Lebih Dekat →</RouterLink>
    </div>
  </section>
</template>
