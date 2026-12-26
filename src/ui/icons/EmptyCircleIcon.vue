<script setup lang="ts">
withDefaults(defineProps<{ iconClass?: string; decorative?: boolean }>(), { decorative: true })
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" fill="none" stroke="currentColor" stroke-width="2.25" :aria-hidden="decorative ? 'true' : undefined">
    <circle cx="12" cy="12" r="8" />
  </svg>
</template>
