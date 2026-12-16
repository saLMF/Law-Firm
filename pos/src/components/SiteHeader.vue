<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import Brand from './Brand.vue';
import { whatsappLink } from '../lib/api';

const open = ref(false);
const route = useRoute();
watch(() => route.fullPath, () => (open.value = false));
const links = [
  ['/', 'Beranda'], ['/tentang-kami', 'Tentang Kami'], ['/layanan', 'Layanan'], ['/tim', 'Tim Advokat'], ['/blog', 'Blog'], ['/kontak', 'Kontak'],
] as const;
</script>

<template>
  <header class="header">
    <div class="wrap nav">
      <Brand />
      <button class="menu" aria-label="Buka menu" :aria-expanded="open" @click="open = !open">☰</button>
      <nav id="navigation" :class="{ open }">
        <RouterLink v-for="[to, label] in links" :key="to" :to="to" :class="{ active: to === '/' ? route.path === '/' : route.path.startsWith(to) }">{{ label }}</RouterLink>
      </nav>
      <a class="btn nav-cta" :href="whatsappLink()" target="_blank" rel="noopener">Hubungi Kami <span>→</span></a>
    </div>
  </header>
</template>
