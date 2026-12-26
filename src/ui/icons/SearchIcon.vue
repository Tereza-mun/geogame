<script setup lang="ts">
defineProps<{ iconClass?: string }>()
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5" />
  </svg>
</template>
