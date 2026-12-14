<script setup lang="ts">
import { RouterLink } from 'vue-router';
defineProps<{ title: string; subtitle?: string }>();
</script>

<template>
  <section class="page-hero">
    <div class="wrap">
      <div class="crumbs"><RouterLink to="/">Beranda</RouterLink> / {{ title }}</div>
      <h1>{{ title }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
  </section>
</template>
