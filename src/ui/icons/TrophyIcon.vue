<script setup lang="ts">
defineProps<{ iconClass?: string }>()
</script>

<template>
  <svg viewBox="0 0 64 64" :class="iconClass" aria-hidden="true">
    <path fill="#ffc84a" d="M20 8h24v6h8a8 8 0 0 1-8 12.6A14 14 0 0 1 34 38v6h8v6H22v-6h8v-6a14 14 0 0 1-10-11.4A8 8 0 0 1 12 14h8V8z" />
    <path fill="#e4572e" d="M24 50h16v6H24z" />
    <path fill="none" stroke="#12363f" stroke-width="2.5" d="M20 14h-6a4 4 0 0 0 4 8M44 14h6a4 4 0 0 1-4 8" />
  </svg>
</template>
