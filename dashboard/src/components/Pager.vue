<script setup lang="ts">
defineProps<{ page: number; totalPages: number }>();
defineEmits<{ go: [number] }>();
</script>
<template>
  <div v-if="totalPages > 1" class="pager">
    <button class="btn ghost sm" :disabled="page <= 1" @click="$emit('go', page - 1)">← Sebelumnya</button>
    <span>{{ page }} / {{ totalPages }}</span>
    <button class="btn ghost sm" :disabled="page >= totalPages" @click="$emit('go', page + 1)">Berikutnya →</button>
  </div>
</template>
