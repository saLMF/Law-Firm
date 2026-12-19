<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { api, mediaUrl, whatsappLink, type Service } from '../lib/api';

const props = defineProps<{ three?: boolean }>();
const items = ref<Service[]>([]);
const loading = ref(true);
const failed = ref(false);
onMounted(async () => {
  try { items.value = await api.services(); } catch { failed.value = true; } finally { loading.value = false; }
});
const cls = computed(() => ['services', { three: props.three }]);
const wa = (s: Service) => whatsappLink(`Halo Albayan Madani & Rekan, saya ingin berkonsultasi mengenai ${s.title}.`);
</script>

<template>
  <div v-if="loading" :class="cls"><div v-for="n in 5" :key="n" class="skeleton"></div></div>
  <p v-else-if="failed" class="state">Layanan belum dapat dimuat. Silakan muat ulang halaman.</p>
  <div v-else :class="cls">
    <article v-for="(s, i) in items" :key="s.id" data-reveal :style="{ '--i': i }">
      <img :src="mediaUrl(s.image)" :alt="s.title" loading="lazy" />
      <div>
        <h3>{{ s.title }}</h3>
        <p>{{ s.description }}</p>
        <a :href="wa(s)" target="_blank" rel="noopener" :aria-label="`Konsultasi ${s.title} via WhatsApp`">→</a>
      </div>
    </article>
  </div>
</template>
