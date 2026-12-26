<script setup lang="ts">
defineProps<{ iconClass?: string }>()
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" aria-hidden="true">
    <path fill="currentColor" d="m12 2.4 2.35 6.2 6.65.28-5.2 4.1 1.78 6.42L12 16.2l-5.58 3.2 1.78-6.42-5.2-4.1 6.65-.28z" />
  </svg>
</template>
