<script setup lang="ts">
import { RouterLink } from 'vue-router';
import Brand from './Brand.vue';
import { settings } from '../lib/api';
const year = new Date().getFullYear();
</script>

<template>
  <footer>
    <div class="wrap footer-grid">
      <Brand />
      <div>
        <h3>Kantor Kami</h3>
        <address>{{ settings.address || 'Jalan Sultan Agung Km 28, Medan Satria, Pondok Ungu, Bekasi, Jawa Barat' }}</address>
        <a v-if="settings.phone" :href="`tel:${settings.phone}`">{{ settings.phone }}</a>
        <a v-if="settings.email" :href="`mailto:${settings.email}`">{{ settings.email }}</a>
      </div>
      <div>
        <h3>Navigasi</h3>
        <RouterLink to="/tentang">Tentang Kami</RouterLink>
        <RouterLink to="/layanan">Layanan Hukum</RouterLink>
        <RouterLink to="/blog">Blog</RouterLink>
        <RouterLink to="/kontak">Kontak</RouterLink>
      </div>
    </div>
    <div class="wrap copyright">© {{ year }} Law Firm Albayan Madani & Rekan. All rights reserved.</div>
  </footer>
</template>
