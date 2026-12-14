<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api, ApiError } from '../lib/api';
import RichEditor from '../components/RichEditor.vue';
import ImageUpload from '../components/ImageUpload.vue';

const route = useRoute();
const router = useRouter();
const id = route.params.id ? Number(route.params.id) : null;
const form = reactive({ title: '', excerpt: '', content: '', coverImage: '', category: 'Umum', status: 'draft' as 'draft' | 'published' });
const loading = ref(!!id);
const saving = ref(false);
const error = ref('');
const ok = ref('');
const fields = ref<Record<string, string>>({});

onMounted(async () => {
  if (!id) return;
  try { Object.assign(form, await api.article(id)); } catch (e) { error.value = (e as Error).message; } finally { loading.value = false; }
});

async function save(status?: 'draft' | 'published') {
  if (status) form.status = status;
  saving.value = true; error.value = ''; ok.value = ''; fields.value = {};
  try {
    const saved = await api.saveArticle(id, { title: form.title, excerpt: form.excerpt, content: form.content, coverImage: form.coverImage, category: form.category, status: form.status });
    if (!id) router.replace(`/articles/${saved.id}`); else ok.value = 'Perubahan disimpan.';
  } catch (e) {
    if (e instanceof ApiError) { error.value = e.message; fields.value = e.fields; } else error.value = 'Gagal menyimpan';
  } finally { saving.value = false; }
}
</script>

<template>
  <div class="head"><h1>{{ id ? 'Edit Artikel' : 'Artikel Baru' }}</h1><RouterLink class="btn ghost" to="/articles">← Kembali</RouterLink></div>
  <p v-if="loading" class="empty">Memuat…</p>
  <form v-else class="card" @submit.prevent="save()">
    <div v-if="ok" class="alert ok" role="status">{{ ok }}</div>
    <div v-if="error" class="alert bad" role="alert">{{ error }}</div>
    <div class="field"><label for="title">Judul *</label><input id="title" v-model="form.title" class="input" required /><div class="err">{{ fields.title }}</div></div>
    <div class="row2">
      <div class="field"><label for="cat">Kategori</label><input id="cat" v-model="form.category" class="input" placeholder="Contoh: Perdata" /></div>
      <div class="field"><label for="st">Status</label><select id="st" v-model="form.status" class="select"><option value="draft">Draft</option><option value="published">Terbit</option></select></div>
    </div>
    <div class="field"><label>Gambar sampul</label><ImageUpload v-model="form.coverImage" /></div>
    <div class="field"><label for="ex">Ringkasan</label><textarea id="ex" v-model="form.excerpt" class="textarea" maxlength="500" style="min-height:70px"></textarea><div class="hint">Tampil di daftar blog. Maksimal 500 karakter.</div></div>
    <div class="field"><label>Isi artikel *</label><RichEditor v-model="form.content" /><div class="err">{{ fields.content }}</div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn" :disabled="saving">{{ saving ? 'Menyimpan…' : 'Simpan' }}</button>
      <button v-if="form.status === 'draft'" type="button" class="btn ghost" :disabled="saving" @click="save('published')">Simpan & Terbitkan</button>
    </div>
  </form>
</template>
