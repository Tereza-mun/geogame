<script setup lang="ts">
import { useTemplateRef } from 'vue'

withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'plain' | 'dark'
    type?: 'button' | 'submit'
    disabled?: boolean
    radius?: 'xl' | '2xl'
    weight?: 'bold' | 'extrabold'
    fadeDisabled?: boolean
  }>(),
  { variant: 'primary', type: 'button', radius: '2xl', weight: 'extrabold' },
)

const button = useTemplateRef('button')
defineExpose({ focus: (options?: FocusOptions) => button.value?.focus(options) })
</script>

<template>
  <button
    ref="button"
    :type="type"
    :disabled="disabled"
    class="transition enabled:active:scale-[.98]"
    :class="[
      radius === 'xl' ? 'rounded-xl' : 'rounded-2xl',
      weight === 'bold' ? 'font-bold' : 'font-extrabold',
      variant === 'primary' && 'bg-sun text-deep',
      variant === 'secondary' && 'bg-deep-2 text-paper',
      variant === 'plain' && 'bg-abyss text-paper',
      variant === 'dark' && 'bg-deep text-white',
      variant === 'primary' && (fadeDisabled ? 'disabled:opacity-50' : 'disabled:bg-sun/55 disabled:text-deep/70'),
    ]"
  >
    <slot />
  </button>
</template>
