<script setup lang="ts">
import { computed } from 'vue'
import PersonIcon from './PersonIcon.vue'

const props = withDefaults(defineProps<{ iconClass?: string; count?: number }>(), { count: 2 })
const people = computed(() => Array.from({ length: props.count }, (_, index) => index))
</script>

<template>
  <span class="flex shrink-0 items-center" aria-hidden="true">
    <PersonIcon
      v-for="person in people"
      :key="person"
      :icon-class="person === 0 ? iconClass : `-ml-1.5 ${iconClass ?? ''}`"
    />
  </span>
</template>
