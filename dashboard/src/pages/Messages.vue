<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, formatDate, type Message, type Stats } from '../lib/api';
import Icon from '../components/Icon.vue';

const rows = ref<Message[]>([]);
const page = ref(1);
const totalPages = ref(1);
const total = ref(0);
const q = ref('');
const tab = ref<'all' | 'unread' | 'read'>('all');
const loading = ref(true);
const error = ref('');
const current = ref<Message | null>(null);
const stats = ref<Stats | null>(null);
const limit = 12;

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const r = await api.messages({
      page: page.value,
      q: q.value,
      unread: tab.value === 'unread' ? '1' : undefined,
      read: tab.value === 'read' ? '1' : undefined,
      limit,
    });
    rows.value = r.data;
    totalPages.value = r.totalPages;
    total.value = r.total;
    if (!current.value && r.data.length) current.value = r.data[0];
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
}
const search = () => { page.value = 1; load(); };
function setTab(t: 'all' | 'unread' | 'read') { tab.value = t; page.value = 1; current.value = null; load(); }
function go(p: number) { page.value = p; load(); }

async function refreshStats() { try { stats.value = await api.stats(); } catch { /* abaikan */ } }

async function view(m: Message) {
  current.value = m;
  if (!m.isRead) {
    try {
      Object.assign(m, await api.markMessage(m.id, true));
      await refreshStats();
    } catch { /* abaikan */ }
  }
}
async function toggle(m: Message) {
  try {
    Object.assign(m, await api.markMessage(m.id, !m.isRead));
    await refreshStats();
  } catch (e) { error.value = (e as Error).message; }
}
async function remove(m: Message) {
  if (!confirm(`Hapus pesan dari ${m.name}?`)) return;
  try {
    await api.deleteMessage(m.id);
    current.value = null;
    await load();
    await refreshStats();
  } catch (e) { error.value = (e as Error).message; }
}

const unread = computed(() => stats.value?.messages.unread ?? 0);
const readCount = computed(() => Math.max(0, (stats.value?.messages.total ?? 0) - unread.value));

const initialsOf = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const avatarColors = ['#bd101b', '#a77a29', '#2f3e46', '#7a3b2e', '#3f5d4e'];
const colorFor = (id: number) => avatarColors[id % avatarColors.length];

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'baru saja';
  if (min < 60) return `${min} mnt lalu`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}
const waLink = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '').replace(/^0/, '62')}`;
const replyLink = (m: Message) => `mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject || 'Konsultasi'))}`;

function exportData() {
  const header = ['Nama', 'Email', 'Telepon', 'Subjek', 'Pesan', 'Status', 'Tanggal'];
  const lines = rows.value.map((m) => [m.name, m.email, m.phone, m.subject, m.message, m.isRead ? 'Dibaca' : 'Baru', formatDate(m.createdAt)]);
  const csv = [header, ...lines].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `konsultasi-albayan-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

onMounted(async () => {
  load();
  refreshStats();
});
</script>

<template>
  <div class="page-hero">
    <div>
      <h2>Permintaan Konsultasi</h2>
      <p>Kelola permintaan yang masuk melalui tombol Konsultasi Sekarang dan formulir di halaman Kontak.</p>
    </div>
    <div class="page-actions">
      <button class="btn round" @click="exportData"><Icon name="download" :size="15" /> Ekspor Data</button>
    </div>
  </div>

  <div class="stat-grid">
    <div class="stat-card">
      <div class="stat-icon pink"><Icon name="chat" :size="18" /></div>
      <div class="label">Permintaan Baru</div>
      <div class="value">{{ unread }}</div>
      <div class="foot"><span class="chip warn">Perlu</span> direspons hari ini</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon gray"><Icon name="mail" :size="18" /></div>
      <div class="label">Sudah Dibaca</div>
      <div class="value">{{ readCount }}</div>
      <div class="foot">Dalam proses tindak lanjut</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon red"><Icon name="file" :size="18" /></div>
      <div class="label">Total Pesan</div>
      <div class="value">{{ stats?.messages.total ?? 0 }}</div>
      <div class="foot">Seluruh permintaan masuk</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon gold"><Icon name="calendar" :size="18" /></div>
      <div class="label">Bulan Ini</div>
      <div class="value">{{ stats?.messages.thisMonth ?? 0 }}</div>
      <div class="foot"><span class="chip ok">▲ Baru</span> periode berjalan</div>
    </div>
  </div>

  <div v-if="error" class="alert bad">{{ error }}</div>

  <div class="msg-layout">
    <div class="inbox-card">
      <div class="inbox-tabs">
        <button :class="{ on: tab === 'all' }" @click="setTab('all')">Semua <span class="count">{{ stats?.messages.total ?? 0 }}</span></button>
        <button :class="{ on: tab === 'unread' }" @click="setTab('unread')">Baru <span class="count">{{ unread }}</span></button>
        <button :class="{ on: tab === 'read' }" @click="setTab('read')">Dibaca <span class="count">{{ readCount }}</span></button>
      </div>
      <form class="filter-row" style="margin: 0; padding: 14px 20px" @submit.prevent="search">
        <div class="search-pill" style="min-width: 0; max-width: none">
          <Icon name="search" :size="15" />
          <input v-model="q" type="search" placeholder="Cari nama, email, subjek..." />
        </div>
      </form>

      <div v-if="loading" class="empty">Memuat…</div>
      <div v-else-if="!rows.length" class="empty">Tidak ada pesan.</div>
      <template v-else>
        <button v-for="m in rows" :key="m.id" class="msg-item" :class="{ on: current?.id === m.id }" @click="view(m)">
          <span class="avatar" :style="{ background: colorFor(m.id) }">{{ initialsOf(m.name) }}</span>
          <span class="who">
            <b>{{ m.name }}</b>
            <p>{{ m.subject || m.message }}</p>
          </span>
          <span class="meta">
            <span>{{ timeAgo(m.createdAt) }}</span>
            <span class="chip" :class="m.isRead ? 'ok' : 'warn'">{{ m.isRead ? 'Dibaca' : 'Baru' }}</span>
          </span>
        </button>
      </template>

      <div class="pagination">
        <span>Menampilkan {{ rows.length }} dari {{ total }} pesan</span>
        <div class="pages">
          <button :disabled="page <= 1" @click="go(page - 1)">‹</button>
          <span style="font-weight: 700; color: var(--ink); padding: 0 6px">{{ page }} / {{ totalPages }}</span>
          <button :disabled="page >= totalPages" @click="go(page + 1)">›</button>
        </div>
      </div>
    </div>

    <div class="detail-card">
      <template v-if="current">
        <div class="detail-head">
          <span class="avatar lg" :style="{ background: colorFor(current.id) }">{{ initialsOf(current.name) }}</span>
          <div class="who">
            <h3>{{ current.name }}</h3>
            <span>Permintaan #KSL-{{ String(current.id).padStart(4, '0') }}</span>
          </div>
          <span class="chip" :class="current.isRead ? 'ok' : 'warn'">{{ current.isRead ? 'Dibaca' : 'Baru' }}</span>
        </div>

        <div class="detail-grid">
          <div><div class="k">Subjek</div><div class="v">{{ current.subject || 'Konsultasi umum' }}</div></div>
          <div><div class="k">Tanggal Masuk</div><div class="v">{{ formatDate(current.createdAt) }}</div></div>
          <div><div class="k">Email</div><div class="v"><a :href="`mailto:${current.email}`">{{ current.email }}</a></div></div>
          <div><div class="k">Telepon</div><div class="v">{{ current.phone || 'Tidak dicantumkan' }}</div></div>
        </div>

        <div class="msg-body">{{ current.message }}</div>

        <div class="detail-actions">
          <a v-if="current.phone" class="btn" :href="waLink(current.phone)" target="_blank" rel="noopener">Hubungi via WhatsApp <Icon name="arrow" :size="14" /></a>
          <a class="btn" :class="{ ghost: current.phone }" :href="replyLink(current)">Balas Email</a>
          <button class="btn ghost" @click="toggle(current)">{{ current.isRead ? 'Tandai belum dibaca' : 'Tandai dibaca' }}</button>
          <button class="btn danger" @click="remove(current)">Hapus</button>
        </div>
      </template>
      <p v-else class="empty">Pilih salah satu permintaan untuk melihat detail.</p>
    </div>
  </div>

  <div class="tips-band">
    <div class="eyebrow">Tips Respons Cepat</div>
    <p>Respons dalam 1×24 jam meningkatkan peluang klien melanjutkan konsultasi hingga 3× lebih besar.</p>
    <RouterLink class="tips-link" to="/settings">Atur Template Balasan →</RouterLink>
  </div>
</template>
