<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<template>
  <section class="team section" data-reveal>
    <div class="wrap team-inner">
      <div>
        <div class="eyebrow">KOMITMEN KAMI</div>
        <h2>Pendampingan hukum<br />yang berorientasi pada Anda.</h2>
        <p>Memahami kebutuhan, merumuskan strategi, dan mendampingi setiap langkah penyelesaian hukum.</p>
        <RouterLink class="text-link" to="/kontak">Hubungi tim kami →</RouterLink>
      </div>
      <img src="/assets/team.webp" alt="Ilustrasi tim profesional, bukan foto anggota firma aktual" />
    </div>
  </section>
</template>
