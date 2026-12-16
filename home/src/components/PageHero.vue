<script setup lang="ts">
import { RouterLink } from 'vue-router';

defineProps<{
  kicker?: string;
  title: string;
  lead?: string;
  num?: string;
  crumb?: string;
}>();
</script>

<template>
  <section class="page-hero-dark">
    <div class="wrap page-hero-inner">
      <div class="page-hero-copy">
        <div v-if="crumb" class="breadcrumb">
          <RouterLink to="/">Beranda</RouterLink>
          <span>/</span>
          <span>{{ crumb }}</span>
        </div>
        <div v-if="kicker" class="hero-kicker">— {{ kicker.toUpperCase() }}</div>
        <h1>{{ title }}</h1>
        <p v-if="lead" class="hero-lead">{{ lead }}</p>
      </div>
      <div v-if="num" class="hero-motif" aria-hidden="true">
        <span class="hero-num">{{ num }}</span>
        <span class="hero-dot"></span>
      </div>
    </div>
  </section>
</template>
