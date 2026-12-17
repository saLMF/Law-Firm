<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { api, type SiteSettings } from '../lib/api';
import { applyFieldErrors } from '@albayan/shared';

const form = reactive<SiteSettings>({ whatsappNumber: '', whatsappMessage: '', phone: '', email: '', address: '', mapUrl: '', notifyEmail: '' });
const loading = ref(true);
const saving = ref(false);
const ok = ref('');
const error = ref('');
const fields = ref<Record<string, string>>({});

onMounted(async () => {
  try { Object.assign(form, await api.settings()); } catch (e) { error.value = (e as Error).message; } finally { loading.value = false; }
});
async function save() {
  saving.value = true; ok.value = ''; error.value = ''; fields.value = {};
  try { Object.assign(form, await api.saveSettings({ ...form })); ok.value = 'Pengaturan disimpan.'; }
  catch (e) { error.value = applyFieldErrors(e, fields.value, ''); }
  finally { saving.value = false; }
}
</script>

<template>
  <div class="head"><h1>Pengaturan Situs</h1></div>
  <p v-if="loading" class="empty">Memuat…</p>
  <form v-else class="card" @submit.prevent="save">
    <div v-if="ok" class="alert ok" role="status">{{ ok }}</div>
    <div v-if="error" class="alert bad" role="alert">{{ error }}</div>
    <h2 style="margin-bottom:12px">WhatsApp</h2>
    <div class="field"><label>Nomor WhatsApp</label><input v-model="form.whatsappNumber" class="input" inputmode="numeric" placeholder="6281234567890" /><div class="hint">Format internasional tanpa + atau spasi. Dipakai tombol “Hubungi”.</div><div class="err">{{ fields.whatsappNumber }}</div></div>
    <div class="field"><label>Pesan awal</label><textarea v-model="form.whatsappMessage" class="textarea" style="min-height:70px"></textarea></div>
    <h2 style="margin:20px 0 12px">Kontak Kantor</h2>
    <div class="row2">
      <div class="field"><label>Telepon</label><input v-model="form.phone" class="input" /></div>
      <div class="field"><label>Email publik</label><input v-model="form.email" class="input" type="email" /><div class="err">{{ fields.email }}</div></div>
    </div>
    <div class="field"><label>Alamat</label><textarea v-model="form.address" class="textarea" style="min-height:70px"></textarea></div>
    <div class="field"><label>Tautan Google Maps</label><input v-model="form.mapUrl" class="input" /><div class="err">{{ fields.mapUrl }}</div></div>
    <h2 style="margin:20px 0 12px">Notifikasi Form Kontak</h2>
    <div class="field"><label>Email penerima pesan</label><input v-model="form.notifyEmail" class="input" type="email" /><div class="hint">Pesan dari form kontak dikirim ke alamat ini. Jika kosong, dipakai email publik di atas.</div><div class="err">{{ fields.notifyEmail }}</div></div>
    <button class="btn" :disabled="saving">{{ saving ? 'Menyimpan…' : 'Simpan Pengaturan' }}</button>
  </form>
</template>
