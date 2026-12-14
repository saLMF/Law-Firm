<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, auth, formatDate, type Stats } from '../lib/api';

const stats = ref<Stats | null>(null);
const error = ref('');
onMounted(async () => { try { stats.value = await api.stats(); } catch (e) { error.value = (e as Error).message; } });
</script>

<template>
  <div class="head"><h1>Halo, {{ auth.admin?.name }}</h1><RouterLink class="btn" to="/articles/new">+ Artikel Baru</RouterLink></div>
  <div v-if="error" class="alert bad">{{ error }}</div>
  <template v-if="stats">
    <div class="grid4">
      <div class="card stat"><b>{{ stats.articles.published }}</b><span>Artikel terbit</span></div>
      <div class="card stat"><b>{{ stats.articles.draft }}</b><span>Draft</span></div>
      <div class="card stat"><b>{{ stats.messages.unread }}</b><span>Pesan belum dibaca</span></div>
      <div class="card stat"><b>{{ stats.services }}</b><span>Layanan</span></div>
    </div>
    <div class="card">
      <div class="head" style="margin-bottom:10px"><h2>Pesan terbaru</h2><RouterLink to="/messages">Lihat semua →</RouterLink></div>
      <p v-if="!stats.latestMessages.length" class="empty">Belum ada pesan masuk.</p>
      <div v-for="m in stats.latestMessages" :key="m.id" style="padding:10px 0;border-top:1px solid var(--line)">
        <b>{{ m.name }}</b> <span class="pill warn" v-if="!m.isRead">Baru</span>
        <div style="color:var(--muted)">{{ m.subject || m.message.slice(0, 80) }} · {{ formatDate(m.createdAt) }}</div>
      </div>
    </div>
  </template>
</template>
