<script setup lang="ts">
import PageHero from '../components/PageHero.vue';
import ServiceGrid from '../components/ServiceGrid.vue';
import CtaBand from '../components/CtaBand.vue';
</script>

<template>
  <PageHero title="Layanan Hukum" subtitle="Pendampingan hukum untuk kebutuhan individu, perusahaan, dan lembaga." />
  <section class="section wrap"><ServiceGrid three /></section>
  <CtaBand />
</template>
