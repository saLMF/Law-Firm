<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { formatDate, mediaUrl, type ArticleSummary } from '../lib/api';
defineProps<{ post: ArticleSummary }>();
</script>

<template>
  <article class="post">
    <RouterLink :to="`/blog/${post.slug}`"><img :src="mediaUrl(post.coverImage, '/assets/team.webp')" :alt="post.title" loading="lazy" /></RouterLink>
    <div>
      <div class="meta">{{ post.category.toUpperCase() }} · {{ formatDate(post.publishedAt) }}</div>
      <h3><RouterLink :to="`/blog/${post.slug}`">{{ post.title }}</RouterLink></h3>
      <p>{{ post.excerpt }}</p>
      <RouterLink class="text-link" :to="`/blog/${post.slug}`">Baca selengkapnya →</RouterLink>
    </div>
  </article>
</template>
