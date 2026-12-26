<script setup lang="ts">
withDefaults(defineProps<{ iconClass?: string; strokeWidth?: number | string; decorative?: boolean }>(), { strokeWidth: 2.75, decorative: true })
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" fill="none" stroke="currentColor" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" :aria-hidden="decorative ? 'true' : undefined">
    <path d="m5 13 5 5L20 7" />
  </svg>
</template>
