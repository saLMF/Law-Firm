<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue';
import { EditorContent, useEditor } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { api, API_URL } from '../lib/api';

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
  url === '' ? e.chain().focus().unsetLink().run() : e.chain().focus().setLink({ href: url }).run();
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
    <div class="bar">
      <button type="button" :class="{ on: editor.isActive('heading', { level: 2 }) }" @click="editor.chain().focus().toggleHeading({ level: 2 }).run()">H2</button>
      <button type="button" :class="{ on: editor.isActive('heading', { level: 3 }) }" @click="editor.chain().focus().toggleHeading({ level: 3 }).run()">H3</button>
      <button type="button" :class="{ on: editor.isActive('bold') }" @click="editor.chain().focus().toggleBold().run()">B</button>
      <button type="button" :class="{ on: editor.isActive('italic') }" @click="editor.chain().focus().toggleItalic().run()"><i>I</i></button>
      <button type="button" :class="{ on: editor.isActive('bulletList') }" @click="editor.chain().focus().toggleBulletList().run()">• Daftar</button>
      <button type="button" :class="{ on: editor.isActive('orderedList') }" @click="editor.chain().focus().toggleOrderedList().run()">1. Daftar</button>
      <button type="button" :class="{ on: editor.isActive('blockquote') }" @click="editor.chain().focus().toggleBlockquote().run()">Kutipan</button>
      <button type="button" :class="{ on: editor.isActive('link') }" @click="setLink">Tautan</button>
      <label><span class="btn-like" style="cursor:pointer;padding:4px 9px;display:inline-block;font-weight:700">Gambar</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="addImage" /></label>
      <button type="button" @click="editor.chain().focus().undo().run()">↶</button>
      <button type="button" @click="editor.chain().focus().redo().run()">↷</button>
    </div>
    <EditorContent :editor="editor" />
  </div>
</template>
