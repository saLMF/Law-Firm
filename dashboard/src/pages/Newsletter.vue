<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { api, formatDate, type NewsletterSubscriber } from '../lib/api';

const rows = ref<NewsletterSubscriber[]>([]);
const loading = ref(true);
const error = ref('');

async function load() {
  loading.value = true; error.value = '';
  try {
    rows.value = await api.newsletter();
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat daftar pelanggan.';
  } finally {
    loading.value = false;
  }
}

async function remove(id: number) {
  if (!confirm('Hapus pelanggan ini dari daftar newsletter?')) return;
  await api.deleteNewsletter(id);
  rows.value = rows.value.filter((r) => r.id !== id);
}

onMounted(load);
</script>

<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1>Newsletter Hukum</h1>
        <p class="muted">Daftar email pengunjung yang berlangganan wawasan hukum dari halaman Blog.</p>
      </div>
    </div>

    <div v-if="loading" class="card">Memuat data…</div>
    <div v-else-if="error" class="card err">{{ error }}</div>
    <div v-else-if="!rows.length" class="card muted">Belum ada pelanggan newsletter.</div>
    <div v-else class="card table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Email</th>
            <th>Tanggal Daftar</th>
            <th style="width:100px">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id">
            <td><strong>{{ r.email }}</strong></td>
            <td>{{ formatDate(r.createdAt) }}</td>
            <td>
              <button class="btn danger sm" @click="remove(r.id)">Hapus</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
