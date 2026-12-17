<script setup lang="ts">
import { reactive, ref } from 'vue';
import { api, auth } from '../lib/api';
import { applyFieldErrors } from '@albayan/shared';

const form = reactive({ currentPassword: '', newPassword: '', confirm: '' });
const busy = ref(false);
const ok = ref('');
const error = ref('');

async function submit() {
  ok.value = ''; error.value = '';
  if (form.newPassword !== form.confirm) { error.value = 'Konfirmasi password tidak sama'; return; }
  busy.value = true;
  try {
    ok.value = (await api.changePassword(form.currentPassword, form.newPassword)).message;
    Object.assign(form, { currentPassword: '', newPassword: '', confirm: '' });
  } catch (e) { error.value = applyFieldErrors(e, {}, 'Gagal mengubah password', 'newPassword'); }
  finally { busy.value = false; }
}
</script>

<template>
  <div class="head"><h1>Akun</h1></div>
  <div class="card" style="max-width:480px">
    <p style="margin-bottom:16px"><b>{{ auth.admin?.name }}</b><br /><span style="color:var(--muted)">{{ auth.admin?.email }}</span></p>
    <h2 style="margin-bottom:12px">Ganti Password</h2>
    <form @submit.prevent="submit">
      <div v-if="ok" class="alert ok" role="status">{{ ok }}</div>
      <div v-if="error" class="alert bad" role="alert">{{ error }}</div>
      <div class="field"><label>Password saat ini</label><input v-model="form.currentPassword" class="input" type="password" autocomplete="current-password" required /></div>
      <div class="field"><label>Password baru</label><input v-model="form.newPassword" class="input" type="password" minlength="8" autocomplete="new-password" required /></div>
      <div class="field"><label>Ulangi password baru</label><input v-model="form.confirm" class="input" type="password" minlength="8" autocomplete="new-password" required /></div>
      <button class="btn" :disabled="busy">{{ busy ? 'Menyimpan…' : 'Ganti Password' }}</button>
    </form>
  </div>
</template>
