<script setup lang="ts">
import { ref } from 'vue';
import { api, mediaUrl } from '../lib/api';
import { applyFieldErrors } from '@albayan/shared';

const props = defineProps<{ modelValue: string }>();
const emit = defineEmits<{ 'update:modelValue': [string] }>();
const busy = ref(false);
const error = ref('');

async function pick(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  busy.value = true; error.value = '';
  try { emit('update:modelValue', (await api.upload(file)).url); }
  catch (err) { error.value = applyFieldErrors(err, {}, 'Upload gagal'); }
  finally { busy.value = false; input.value = ''; }
}
</script>

<template>
  <div>
    <div class="uploader">
      <img v-if="props.modelValue" class="thumb" :src="mediaUrl(props.modelValue)" alt="" />
      <label class="btn ghost sm">{{ busy ? 'Mengunggah…' : props.modelValue ? 'Ganti gambar' : 'Pilih gambar' }}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden :disabled="busy" @change="pick" />
      </label>
      <button v-if="props.modelValue" type="button" class="btn danger sm" @click="emit('update:modelValue', '')">Hapus</button>
    </div>
    <div class="hint">JPG, PNG, WEBP, atau GIF. Maksimal 3 MB.</div>
    <div v-if="error" class="err">{{ error }}</div>
  </div>
</template>
