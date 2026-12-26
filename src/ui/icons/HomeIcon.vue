<script setup lang="ts">
defineProps<{ iconClass?: string }>()
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 11.5 12 4.5l8 7" />
    <path d="M6.5 10.5V19.5h11V10.5" />
  </svg>
</template>
