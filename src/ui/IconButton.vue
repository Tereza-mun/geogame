<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <button type="button" class="grid shrink-0 place-items-center rounded-full" :aria-label="label">
    <slot />
  </button>
</template>
