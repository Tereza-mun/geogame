<script setup lang="ts">
import BackIcon from './icons/BackIcon.vue'
import IconButton from './IconButton.vue'

withDefaults(defineProps<{ label?: string }>(), { label: 'Zpět' })
defineEmits<{ click: [] }>()
</script>

<template>
  <IconButton :label="label" class="-ml-2 size-11 hover:bg-deep-2" @click="$emit('click')">
    <BackIcon icon-class="size-6" />
  </IconButton>
</template>
