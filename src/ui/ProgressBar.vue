<script setup lang="ts">
defineProps<{ value: number; max: number; label: string }>()
</script>

<template>
  <span
    class="block overflow-hidden rounded-full bg-deep-2"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="value"
  >
    <span class="block h-full origin-left rounded-full bg-sun transition-transform" :style="{ transform: `scaleX(${max ? value / max : 0})` }" />
  </span>
</template>
