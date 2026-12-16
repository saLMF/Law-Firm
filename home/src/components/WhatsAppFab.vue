<script setup lang="ts">
import { settings, whatsappLink } from '../lib/api';
</script>

<template>
  <a v-if="settings.whatsappNumber" class="wa-fab" :href="whatsappLink()" target="_blank" rel="noopener" aria-label="Chat WhatsApp">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.1L2 22l5-1.6A9.9 9.9 0 1 0 12.04 2Zm5.8 14.1c-.25.7-1.4 1.3-1.95 1.35-.5.05-1.1.07-1.8-.12-.4-.13-.95-.3-1.6-.6-2.8-1.2-4.6-4-4.75-4.2-.13-.18-1.1-1.46-1.1-2.8s.7-2 .95-2.27c.25-.27.55-.33.73-.33h.52c.17 0 .4-.06.62.48.25.57.8 1.95.87 2.1.07.14.1.3.02.48-.1.18-.14.3-.27.46-.14.16-.29.35-.41.47-.14.13-.28.28-.12.55.16.27.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.27.13.43.1.6-.06.15-.18.68-.8.86-1.07.18-.27.36-.22.6-.13.25.09 1.57.74 1.84.88.27.13.45.2.52.3.06.1.06.64-.19 1.34Z"/></svg>
    <span>Chat WhatsApp</span>
  </a>
</template>
