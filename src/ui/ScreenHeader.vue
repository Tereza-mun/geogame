<script setup lang="ts">
import { useTemplateRef } from 'vue'
import BackButton from './BackButton.vue'

withDefaults(defineProps<{ title?: string; titleClass?: string; backLabel?: string }>(), { titleClass: 'text-2xl font-extrabold', backLabel: 'Zpět' })
defineEmits<{ back: [] }>()

const heading = useTemplateRef('heading')
defineExpose({ focus: (options?: FocusOptions) => heading.value?.focus(options) })
</script>

<template>
  <header class="flex items-center gap-3">
    <BackButton :label="backLabel" @click="$emit('back')" />
    <div class="min-w-0 flex-1">
      <h1 ref="heading" tabindex="-1" :class="titleClass">
        <slot name="title">{{ title }}</slot>
      </h1>
      <slot />
    </div>
  </header>
</template>
