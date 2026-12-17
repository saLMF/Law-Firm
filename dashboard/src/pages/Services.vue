<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { api, mediaUrl, type Service } from '../lib/api';
import { applyFieldErrors } from '@albayan/shared';
import ImageUpload from '../components/ImageUpload.vue';

const rows = ref<Service[]>([]);
const loading = ref(true);
const error = ref('');
const editing = ref<number | null | undefined>(undefined); // undefined = modal tertutup, null = baru
const form = reactive({ title: '', description: '', image: '', sortOrder: 0, isActive: true });
const fields = ref<Record<string, string>>({});
const saving = ref(false);

async function load() {
  loading.value = true;
  try { rows.value = await api.services(); } catch (e) { error.value = (e as Error).message; } finally { loading.value = false; }
}
function open(s?: Service) {
  editing.value = s ? s.id : null; fields.value = {}; error.value = '';
  Object.assign(form, s ? { title: s.title, description: s.description, image: s.image, sortOrder: s.sortOrder, isActive: s.isActive } : { title: '', description: '', image: '', sortOrder: rows.value.length, isActive: true });
}
async function save() {
  saving.value = true; fields.value = {};
  try { await api.saveService(editing.value ?? null, { ...form }); editing.value = undefined; await load(); }
  catch (e) { error.value = applyFieldErrors(e, fields.value, ''); }
  finally { saving.value = false; }
}
async function remove(s: Service) {
  if (!confirm(`Hapus layanan "${s.title}"?`)) return;
  try { await api.deleteService(s.id); await load(); } catch (e) { error.value = (e as Error).message; }
}
onMounted(load);
</script>

<template>
  <div class="head"><h1>Layanan</h1><button class="btn" @click="open()">+ Layanan Baru</button></div>
  <div v-if="error && editing === undefined" class="alert bad">{{ error }}</div>
  <div class="tbl">
    <table>
      <thead><tr><th></th><th>Layanan</th><th>Urutan</th><th>Status</th><th></th></tr></thead>
      <tbody>
        <tr v-if="loading"><td colspan="5" class="empty">Memuat…</td></tr>
        <tr v-else-if="!rows.length"><td colspan="5" class="empty">Belum ada layanan.</td></tr>
        <tr v-for="s in rows" :key="s.id">
          <td><img class="thumb" :src="mediaUrl(s.image)" alt="" /></td>
          <td><b>{{ s.title }}</b><div style="color:var(--muted)">{{ s.description }}</div></td>
          <td>{{ s.sortOrder }}</td>
          <td><span class="pill" :class="s.isActive ? 'ok' : ''">{{ s.isActive ? 'Tampil' : 'Disembunyikan' }}</span></td>
          <td class="actions"><button class="btn ghost sm" @click="open(s)">Edit</button><button class="btn danger sm" @click="remove(s)">Hapus</button></td>
        </tr>
      </tbody>
    </table>
  </div>

  <div v-if="editing !== undefined" class="modal" @click.self="editing = undefined">
    <form class="card" @submit.prevent="save">
      <h2 style="margin-bottom:14px">{{ editing ? 'Edit Layanan' : 'Layanan Baru' }}</h2>
      <div v-if="error" class="alert bad">{{ error }}</div>
      <div class="field"><label>Nama layanan *</label><input v-model="form.title" class="input" required /><div class="err">{{ fields.title }}</div></div>
      <div class="field"><label>Deskripsi singkat *</label><textarea v-model="form.description" class="textarea" maxlength="600" required></textarea><div class="err">{{ fields.description }}</div></div>
      <div class="field"><label>Gambar</label><ImageUpload v-model="form.image" /></div>
      <div class="row2">
        <div class="field"><label>Urutan</label><input v-model.number="form.sortOrder" class="input" type="number" min="0" /></div>
        <div class="field"><label>&nbsp;</label><label class="toggle"><input v-model="form.isActive" type="checkbox" /> Tampilkan di situs</label></div>
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end"><button type="button" class="btn ghost" @click="editing = undefined">Batal</button><button class="btn" :disabled="saving">{{ saving ? 'Menyimpan…' : 'Simpan' }}</button></div>
    </form>
  </div>
</template>
