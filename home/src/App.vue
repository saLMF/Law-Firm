<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import SiteHeader from './components/SiteHeader.vue';
import SiteFooter from './components/SiteFooter.vue';
import WhatsAppFab from './components/WhatsAppFab.vue';
import { loadSettings } from './lib/api';
onMounted(loadSettings);
</script>

<template>
  <SiteHeader />
  <main><RouterView /></main>
  <SiteFooter />
  <WhatsAppFab />
</template>
