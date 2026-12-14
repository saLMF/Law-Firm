<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<template>
  <section class="section wrap state">
    <h1 style="font-size:48px;color:var(--red)">404</h1>
    <p>Halaman yang Anda cari tidak ditemukan.</p>
    <RouterLink class="btn" to="/" style="margin-top:20px">Kembali ke Beranda</RouterLink>
  </section>
</template>
