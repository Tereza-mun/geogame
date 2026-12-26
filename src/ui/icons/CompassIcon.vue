<script setup lang="ts">
defineProps<{ iconClass?: string }>()
</script>

<template>
  <svg viewBox="0 0 24 24" :class="iconClass" aria-hidden="true">
    <circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="2.2" />
    <path fill="currentColor" d="M12 5.2 13.3 10.7 12 12.2 10.7 10.7z" />
    <path fill="currentColor" d="M12 18.8 10.7 13.3 12 11.8 13.3 13.3z" />
    <circle cx="12" cy="12" r="1.5" />
  </svg>
</template>
