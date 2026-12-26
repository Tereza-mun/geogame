<script setup lang="ts">
defineProps<{ iconClass?: string }>()
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" aria-hidden="true">
    <path fill="currentColor" d="M4 16.5 6.2 8l3.3 4.2L12 6.2l2.5 6 3.3-4.2 2.2 8.5H4z" />
    <path fill="currentColor" d="M4.5 17.5h15v2.2h-15z" />
  </svg>
</template>
