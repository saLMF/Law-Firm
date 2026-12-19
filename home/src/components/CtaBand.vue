<script setup lang="ts">
import { settings, whatsappLink } from '../lib/api';
</script>

<template>
  <section class="wrap contact" data-reveal>
    <div>
      <h2>Konsultasikan Permasalahan<br />Hukum Anda Hari Ini</h2>
      <p>Dapatkan pendampingan hukum dari tim profesional kami.</p>
    </div>
    <div class="actions" style="margin:0">
      <a class="btn white" :href="whatsappLink()" target="_blank" rel="noopener">Hubungi via WhatsApp →</a>
      <a v-if="settings.mapUrl" class="btn white" :href="settings.mapUrl" target="_blank" rel="noopener">Lokasi Kantor →</a>
    </div>
  </section>
</template>
