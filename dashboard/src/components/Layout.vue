<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';
import { api, auth, logout } from '../lib/api';

const router = useRouter();
const route = useRoute();
const unread = ref(0);
async function refreshUnread() { try { unread.value = (await api.stats()).messages.unread; } catch { /* abaikan */ } }
onMounted(refreshUnread);
router.afterEach(refreshUnread);
const signOut = () => { logout(); router.push('/login'); };
</script>

<template>
  <div class="shell">
    <aside class="side">
      <div class="brand"><img src="/logo.png" alt="" /><span>Albayan Madani<small>Dashboard Admin</small></span></div>
      <RouterLink to="/">Ringkasan</RouterLink>
      <RouterLink to="/articles" :class="{ active: route.path.startsWith('/articles') }">Artikel</RouterLink>
      <RouterLink to="/services">Layanan</RouterLink>
      <RouterLink to="/messages">Pesan Masuk <span v-if="unread" class="badge">{{ unread }}</span></RouterLink>
      <RouterLink to="/settings">Pengaturan</RouterLink>
      <RouterLink to="/account">Akun</RouterLink>
      <div class="spacer"></div>
      <div class="who">{{ auth.admin?.email }}</div>
      <button class="link" @click="signOut">Keluar</button>
    </aside>
    <main class="main"><RouterView :key="route.fullPath" /></main>
  </div>
</template>
