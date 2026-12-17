<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api } from '../lib/api';
import { applyFieldErrors } from '@albayan/shared';

const route = useRoute();
const token = String(route.query.token || '');
const password = ref('');
const confirm = ref('');
const busy = ref(false);
const done = ref(false);
const error = ref('');

async function submit() {
  error.value = '';
  if (password.value !== confirm.value) { error.value = 'Konfirmasi password tidak sama'; return; }
  busy.value = true;
  try { await api.reset(token, password.value); done.value = true; }
  catch (e) { error.value = applyFieldErrors(e, {}, 'Gagal mengubah password', 'password'); }
  finally { busy.value = false; }
}
</script>

<template>
  <div class="auth">
    <div v-if="!token" class="card">
      <h1>Tautan tidak valid</h1>
      <p class="sub">Silakan minta tautan reset password yang baru.</p>
      <div class="links"><RouterLink to="/forgot-password">Minta tautan baru</RouterLink></div>
    </div>
    <div v-else-if="done" class="card">
      <h1>Password diperbarui</h1>
      <p class="sub">Silakan masuk dengan password baru Anda.</p>
      <RouterLink class="btn" to="/login">Ke halaman login</RouterLink>
    </div>
    <form v-else class="card" @submit.prevent="submit">
      <h1>Buat Password Baru</h1>
      <p class="sub">Minimal 8 karakter.</p>
      <div v-if="error" class="alert bad" role="alert">{{ error }}</div>
      <div class="field"><label for="p1">Password baru</label><input id="p1" v-model="password" class="input" type="password" minlength="8" autocomplete="new-password" required autofocus /></div>
      <div class="field"><label for="p2">Ulangi password</label><input id="p2" v-model="confirm" class="input" type="password" minlength="8" autocomplete="new-password" required /></div>
      <button class="btn" style="width:100%;justify-content:center" :disabled="busy">{{ busy ? 'Menyimpan…' : 'Simpan Password' }}</button>
    </form>
  </div>
</template>
