<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';

defineProps<{
  kicker?: string;
  title: string;
  lead?: string;
  num?: string;
  crumb?: string;
}>();

const numEl = ref<HTMLElement | null>(null);
const dotEl = ref<HTMLElement | null>(null);
let raf = 0;

function onScroll() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    const y = window.scrollY;
    if (y > 700) return;
    if (numEl.value) numEl.value.style.transform = `translateY(${Math.max(-14, -y * 0.05)}px)`;
    if (dotEl.value) dotEl.value.style.transform = `translateY(${Math.min(10, y * 0.035)}px)`;
  });
}

onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  cancelAnimationFrame(raf);
});
</script>

<template>
  <section class="page-hero-dark">
    <div class="wrap page-hero-inner">
      <div class="page-hero-copy">
        <div v-if="crumb" class="breadcrumb" data-mount>
          <RouterLink to="/">Beranda</RouterLink>
          <span>/</span>
          <span>{{ crumb }}</span>
        </div>
        <div v-if="kicker" class="hero-kicker" data-mount :style="{ '--i': crumb ? 1 : 0 }">— {{ kicker.toUpperCase() }}</div>
        <h1 data-mount :style="{ '--i': crumb ? 2 : 1 }">{{ title }}</h1>
        <p v-if="lead" class="hero-lead" data-mount :style="{ '--i': crumb ? 3 : 2 }">{{ lead }}</p>
      </div>
      <div v-if="num" class="hero-motif" aria-hidden="true">
        <span ref="numEl" class="hero-num">{{ num }}</span>
        <span ref="dotEl" class="hero-dot"></span>
      </div>
    </div>
  </section>
</template>
