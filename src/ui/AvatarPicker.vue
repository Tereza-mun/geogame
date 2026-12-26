<script setup lang="ts">
import AvatarIcon from './AvatarIcon.vue'
import { AVATARS, type AvatarId } from '../lib/profile'

withDefaults(
  defineProps<{
    modelValue: AvatarId | null
    label?: string
    iconClass?: string
    buttonClass?: string
  }>(),
  { label: 'Avatar', iconClass: 'size-14', buttonClass: 'p-1.5' },
)

const emit = defineEmits<{ 'update:modelValue': [avatar: AvatarId] }>()
const labels = Object.fromEntries(AVATARS.map((id, index) => [id, `Avatar ${index + 1}`])) as Record<AvatarId, string>
</script>

<template>
  <div class="grid grid-cols-4 gap-2" role="radiogroup" :aria-label="label">
    <button
      v-for="item in AVATARS"
      :key="item"
      type="button"
      class="grid place-items-center rounded-2xl transition active:scale-[.98]"
      :class="[buttonClass, modelValue === item ? 'bg-sun' : 'bg-abyss']"
      role="radio"
      :aria-checked="modelValue === item"
      :aria-label="labels[item]"
      @click="emit('update:modelValue', item)"
    >
      <AvatarIcon :avatar="item" :icon-class="iconClass" />
    </button>
  </div>
</template>
