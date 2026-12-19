<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import SiteHeader from './components/SiteHeader.vue';
import SiteFooter from './components/SiteFooter.vue';
import WhatsAppFab from './components/WhatsAppFab.vue';
import { loadSettings } from './lib/api';
import { initReveal } from './lib/reveal';

const route = useRoute();
onMounted(() => {
  loadSettings();
  initReveal();
});
</script>

<template>
  <SiteHeader />
  <main>
    <RouterView v-slot="{ Component }">
      <Transition name="route" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>
  <SiteFooter />
  <WhatsAppFab />
</template>
