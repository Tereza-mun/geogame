<script setup lang="ts">
defineProps<{ iconClass?: string }>()
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4.5 12a7.5 7.5 0 0 1 12.7-5.4" />
    <path d="M17.5 4.5v4h-4" />
    <path d="M19.5 12a7.5 7.5 0 0 1-12.7 5.4" />
    <path d="M6.5 19.5v-4h4" />
  </svg>
</template>
