<script setup lang="ts">
withDefaults(defineProps<{ iconClass?: string; strokeWidth?: number | string; decorative?: boolean }>(), { strokeWidth: 2.5, decorative: true })
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" fill="none" stroke="currentColor" :stroke-width="strokeWidth" stroke-linecap="round" :aria-hidden="decorative ? 'true' : undefined">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
</template>
