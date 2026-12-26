<script setup lang="ts">
import CloseIcon from './icons/CloseIcon.vue'
import IconButton from './IconButton.vue'

withDefaults(defineProps<{ label?: string; iconClass?: string }>(), { label: 'Zavřít', iconClass: 'size-5' })
defineEmits<{ click: [] }>()
</script>

<template>
  <IconButton :label="label" class="size-10 hover:bg-deep" @click="$emit('click')">
    <CloseIcon :icon-class="iconClass" />
  </IconButton>
</template>
