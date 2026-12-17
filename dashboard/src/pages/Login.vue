<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api, auth, setToken } from '../lib/api';
import { applyFieldErrors } from '@albayan/shared';

const router = useRouter();
const route = useRoute();
const email = ref('');
const password = ref('');
const busy = ref(false);
const error = ref('');

async function submit() {
  busy.value = true; error.value = '';
  try {
    const res = await api.login(email.value, password.value);
    setToken(res.token); auth.admin = res.admin;
    const to = String(route.query.redirect || '/');
    router.push(to.startsWith('/') ? to : '/');
  } catch (e) { error.value = applyFieldErrors(e, {}, 'Gagal masuk'); }
  finally { busy.value = false; }
}
</script>

<template>
  <div class="auth">
    <form class="card" @submit.prevent="submit">
      <img class="logo" src="/logo.png" alt="Albayan Madani" />
      <h1>Masuk Dashboard</h1>
      <p class="sub">Khusus admin Albayan Madani & Rekan.</p>
      <div v-if="error" class="alert bad" role="alert">{{ error }}</div>
      <div class="field"><label for="email">Email</label><input id="email" v-model="email" class="input" type="email" autocomplete="username" required autofocus /></div>
      <div class="field"><label for="password">Password</label><input id="password" v-model="password" class="input" type="password" autocomplete="current-password" required /></div>
      <button class="btn" style="width:100%;justify-content:center" :disabled="busy">{{ busy ? 'Memproses…' : 'Masuk' }}</button>
      <div class="links"><RouterLink to="/forgot-password">Lupa password?</RouterLink></div>
    </form>
  </div>
</template>
