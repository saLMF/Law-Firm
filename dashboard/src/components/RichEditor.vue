<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue';
import { EditorContent, useEditor } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { api, API_URL } from '../lib/api';
import Icon from './Icon.vue';

const props = defineProps<{ modelValue: string }>();
const emit = defineEmits<{ 'update:modelValue': [string] }>();

const editor = useEditor({
  content: props.modelValue,
  extensions: [StarterKit.configure({ heading: { levels: [2, 3] } }), Link.configure({ openOnClick: false }), Image],
  onUpdate: ({ editor }) => emit('update:modelValue', editor.getHTML()),
});
watch(() => props.modelValue, (v) => {
  if (editor.value && v !== editor.value.getHTML()) editor.value.commands.setContent(v, false);
});
onBeforeUnmount(() => editor.value?.destroy());

function setLink() {
  const e = editor.value; if (!e) return;
  const url = window.prompt('Alamat tautan (kosongkan untuk menghapus):', e.getAttributes('link').href || 'https://');
  if (url === null) return;
  if (url === '') e.chain().focus().unsetLink().run();
  else e.chain().focus().setLink({ href: url }).run();
}
async function addImage(ev: Event) {
  const input = ev.target as HTMLInputElement;
  const file = input.files?.[0]; if (!file) return;
  try {
    const { url } = await api.upload(file);
    editor.value?.chain().focus().setImage({ src: API_URL + url }).run();
  } catch (err) { window.alert((err as Error).message); }
  input.value = '';
}
</script>

<template>
  <div v-if="editor" class="editor">
    <div class="bar" role="toolbar" aria-label="Format teks">
      <button type="button" class="tb" title="Judul besar (H2)" :class="{ on: editor.isActive('heading', { level: 2 }) }" @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"><Icon name="heading-2" :size="17" /></button>
      <button type="button" class="tb" title="Sub judul (H3)" :class="{ on: editor.isActive('heading', { level: 3 }) }" @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"><Icon name="heading-3" :size="17" /></button>
      <span class="sep"></span>
      <button type="button" class="tb" title="Tebal (Ctrl+B)" :class="{ on: editor.isActive('bold') }" @click="editor.chain().focus().toggleBold().run()"><Icon name="bold" :size="17" /></button>
      <button type="button" class="tb" title="Miring (Ctrl+I)" :class="{ on: editor.isActive('italic') }" @click="editor.chain().focus().toggleItalic().run()"><Icon name="italic" :size="17" /></button>
      <button type="button" class="tb" title="Coret" :class="{ on: editor.isActive('strike') }" @click="editor.chain().focus().toggleStrike().run()"><Icon name="strike" :size="17" /></button>
      <span class="sep"></span>
      <button type="button" class="tb" title="Daftar poin" :class="{ on: editor.isActive('bulletList') }" @click="editor.chain().focus().toggleBulletList().run()"><Icon name="bullet" :size="17" /></button>
      <button type="button" class="tb" title="Daftar bernomor" :class="{ on: editor.isActive('orderedList') }" @click="editor.chain().focus().toggleOrderedList().run()"><Icon name="ordered" :size="17" /></button>
      <button type="button" class="tb" title="Kutipan" :class="{ on: editor.isActive('blockquote') }" @click="editor.chain().focus().toggleBlockquote().run()"><Icon name="quote" :size="17" /></button>
      <span class="sep"></span>
      <button type="button" class="tb" title="Tautan" :class="{ on: editor.isActive('link') }" @click="setLink"><Icon name="link" :size="17" /></button>
      <label class="tb file" title="Sisipkan gambar">
        <Icon name="image" :size="17" />
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="addImage" />
      </label>
      <span class="sep"></span>
      <button type="button" class="tb" title="Urungkan (Ctrl+Z)" :disabled="!editor.can().undo()" @click="editor.chain().focus().undo().run()"><Icon name="undo" :size="17" /></button>
      <button type="button" class="tb" title="Ulangi (Ctrl+Y)" :disabled="!editor.can().redo()" @click="editor.chain().focus().redo().run()"><Icon name="redo" :size="17" /></button>
    </div>
    <EditorContent :editor="editor" />
  </div>
</template>
