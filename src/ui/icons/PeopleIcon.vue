<script setup lang="ts">
import PersonIcon from './PersonIcon.vue'

defineProps<{ iconClass?: string }>()
</script>

<template>
  <span class="flex shrink-0 items-center" aria-hidden="true">
    <PersonIcon :icon-class="iconClass" />
    <PersonIcon :icon-class="`-ml-1.5 ${iconClass ?? ''}`" />
  </span>
</template>
