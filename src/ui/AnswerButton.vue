<script setup lang="ts">
import CheckIcon from './icons/CheckIcon.vue'
import CloseIcon from './icons/CloseIcon.vue'

defineProps<{
  state: 'idle' | 'picked' | 'correct' | 'wrong' | 'dimmed'
  revealed?: boolean
  pressed?: boolean
}>()
defineEmits<{ click: [] }>()

const STATE_CLASS = {
  idle: 'bg-paper text-deep hover:bg-sea active:scale-[.98]',
  picked: 'bg-sun text-deep',
  correct: 'bg-good text-white',
  wrong: 'bg-bad text-white',
  dimmed: 'bg-deep-2 text-sea',
}
</script>

<template>
  <button
    type="button"
    class="flex min-h-13 short:min-h-11 land:min-h-10 w-full items-center justify-between gap-2 rounded-xl px-4 py-2 text-left text-lg font-semibold leading-tight transition sm:min-h-16 land:py-1 land:text-base"
    :class="STATE_CLASS[state]"
    :aria-disabled="revealed"
    :aria-pressed="pressed"
    @click="$emit('click')"
  >
    <slot />
    <CheckIcon v-if="state === 'picked'" icon-class="size-6 shrink-0" :stroke-width="3" :decorative="false" role="img" aria-label="Vybráno" />
    <CheckIcon v-else-if="state === 'correct'" icon-class="size-6 shrink-0" :stroke-width="3" :decorative="false" role="img" aria-label="Správná odpověď" />
    <CloseIcon v-else-if="state === 'wrong'" icon-class="size-6 shrink-0" :stroke-width="3" :decorative="false" role="img" aria-label="Tvoje odpověď, špatně" />
  </button>
</template>
