<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '../lib/api';
import { applyFieldErrors } from '@albayan/shared';

const email = ref('');
const busy = ref(false);
const done = ref('');
const error = ref('');

async function submit() {
  busy.value = true; error.value = ''; done.value = '';
  try { done.value = (await api.forgot(email.value)).message; }
  catch (e) { error.value = applyFieldErrors(e, {}, 'Gagal mengirim permintaan'); }
  finally { busy.value = false; }
}
</script>

<template>
  <div class="auth">
    <form class="card" @submit.prevent="submit">
      <h1>Lupa Password</h1>
      <p class="sub">Masukkan email admin. Kami akan mengirim tautan untuk membuat password baru.</p>
      <div v-if="done" class="alert ok" role="status">{{ done }}</div>
      <div v-if="error" class="alert bad" role="alert">{{ error }}</div>
      <div class="field"><label for="email">Email</label><input id="email" v-model="email" class="input" type="email" required autofocus /></div>
      <button class="btn" style="width:100%;justify-content:center" :disabled="busy">{{ busy ? 'Mengirim…' : 'Kirim Tautan Reset' }}</button>
      <div class="links"><RouterLink to="/login">← Kembali ke login</RouterLink></div>
    </form>
  </div>
</template>
