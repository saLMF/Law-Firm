<script setup lang="ts">
withDefaults(defineProps<{ name: string; size?: number }>(), { size: 18 });

const paths: Record<string, string> = {
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  file: 'M6 3h8l4 4v14H6zM14 3v5h4M9 13h6M9 17h6',
  briefcase: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18',
  chat: 'M4 5h16v11H9l-5 4z',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  bell: 'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  external: 'M7 17L17 7M9 7h8v8',
  logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  plus: 'M12 5v14M5 12h14',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  book: 'M4 4h7v16H4zM13 4h7v16h-7z',
  bold: 'M7 4h7a4 4 0 010 8H7zM7 12h8a4 4 0 010 8H7z',
  italic: 'M11 4h7M6 20h7M14 4l-4 16',
  strike: 'M4 12h16M8 8a4 4 0 014-3 4 4 0 014 3M8 16a4 4 0 004 3 4 4 0 004-3',
  quote: 'M9 7H5v4c0 2 1 3 3 3M19 7h-4v4c0 2 1 3 3 3',
  link: 'M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5a1 1 0 100-2 1 1 0 000 2z',
  bullet: 'M9 6h12M9 12h12M9 18h12M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  ordered: 'M10 6h11M10 12h11M10 18h11M4 5h1v4M3.6 15.5c0-.8.6-1.5 1.4-1.5s1.4.6 1.4 1.4c0 1.4-2.8 1.9-2.8 3.6h2.8',
  undo: 'M9 14l-5-5 5-5M4 9h9a6 6 0 010 12h-3',
  redo: 'M15 14l5-5-5-5M20 9h-9a6 6 0 000 12h3',
  'heading-2': 'M4 6v12M12 6v12M4 12h8M17 10a2 2 0 114 0c0 1.5-2 2-4 4h4',
  'heading-3': 'M4 6v12M12 6v12M4 12h8M17 9a2 2 0 114 0c0 1.2-1 1.8-2 2 1 0 2 .7 2 2a2 2 0 11-4 0',
};
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="paths[name] ?? ''" />
  </svg>
</template>
