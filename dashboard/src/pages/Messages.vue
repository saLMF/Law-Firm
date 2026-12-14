<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { api, formatDate, type Message } from '../lib/api';
import Pager from '../components/Pager.vue';

const rows = ref<Message[]>([]);
const page = ref(1);
const totalPages = ref(1);
const q = ref('');
const unreadOnly = ref(false);
const loading = ref(true);
const error = ref('');
const current = ref<Message | null>(null);

async function load() {
  loading.value = true; error.value = '';
  try {
    const r = await api.messages({ page: page.value, q: q.value, unread: unreadOnly.value ? '1' : undefined, limit: 15 });
    rows.value = r.data; totalPages.value = r.totalPages;
  } catch (e) { error.value = (e as Error).message; } finally { loading.value = false; }
}
const search = () => { page.value = 1; load(); };
async function view(m: Message) {
  current.value = m;
  if (!m.isRead) { try { Object.assign(m, await api.markMessage(m.id, true)); } catch { /* abaikan */ } }
}
async function toggle(m: Message) { Object.assign(m, await api.markMessage(m.id, !m.isRead)); }
async function remove(m: Message) {
  if (!confirm(`Hapus pesan dari ${m.name}?`)) return;
  try { await api.deleteMessage(m.id); current.value = null; await load(); } catch (e) { error.value = (e as Error).message; }
}
onMounted(load);
</script>

<template>
  <div class="head"><h1>Pesan Masuk</h1></div>
  <form class="filters" @submit.prevent="search">
    <input v-model="q" class="input" type="search" placeholder="Cari nama, email, subjek…" />
    <label class="toggle"><input v-model="unreadOnly" type="checkbox" @change="search" /> Belum dibaca</label>
    <button class="btn ghost">Cari</button>
  </form>
  <div v-if="error" class="alert bad">{{ error }}</div>
  <div class="tbl">
    <table>
      <thead><tr><th>Pengirim</th><th>Subjek / Pesan</th><th>Waktu</th><th></th></tr></thead>
      <tbody>
        <tr v-if="loading"><td colspan="4" class="empty">Memuat…</td></tr>
        <tr v-else-if="!rows.length"><td colspan="4" class="empty">Tidak ada pesan.</td></tr>
        <tr v-for="m in rows" :key="m.id" :style="{ fontWeight: m.isRead ? 400 : 700 }">
          <td>{{ m.name }}<div style="color:var(--muted);font-weight:400">{{ m.email }}</div></td>
          <td>{{ m.subject || m.message.slice(0, 70) }}</td>
          <td>{{ formatDate(m.createdAt) }}</td>
          <td class="actions"><button class="btn ghost sm" @click="view(m)">Buka</button></td>
        </tr>
      </tbody>
    </table>
  </div>
  <Pager :page="page" :total-pages="totalPages" @go="(p) => { page = p; load(); }" />

  <div v-if="current" class="modal" @click.self="current = null">
    <div class="card">
      <h2>{{ current.subject || 'Pesan dari ' + current.name }}</h2>
      <div style="color:var(--muted);margin-top:4px">{{ current.name }} · <a :href="`mailto:${current.email}`">{{ current.email }}</a><template v-if="current.phone"> · {{ current.phone }}</template></div>
      <div style="color:var(--muted);font-size:12px">{{ formatDate(current.createdAt) }} · Notifikasi email: {{ current.emailSent ? 'terkirim' : 'tidak terkirim' }}</div>
      <div class="msg-body">{{ current.message }}</div>
      <div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap">
        <div style="display:flex;gap:8px">
          <a class="btn sm" :href="`mailto:${current.email}?subject=${encodeURIComponent('Re: ' + (current.subject || 'Konsultasi'))}`">Balas via Email</a>
          <button class="btn ghost sm" @click="toggle(current)">{{ current.isRead ? 'Tandai belum dibaca' : 'Tandai dibaca' }}</button>
        </div>
        <div style="display:flex;gap:8px"><button class="btn danger sm" @click="remove(current)">Hapus</button><button class="btn ghost sm" @click="current = null">Tutup</button></div>
      </div>
    </div>
  </div>
</template>
