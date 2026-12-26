<script setup lang="ts">
defineProps<{ iconClass?: string }>()
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="3.25" />
    <path d="M5.5 19.25c.7-3.2 3.2-5 6.5-5s5.8 1.8 6.5 5" />
  </svg>
</template>
