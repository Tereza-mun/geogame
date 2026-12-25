<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { applyUpdate, onUpdateReady } from '../lib/appUpdate'

defineProps<{ allowed: boolean }>()
const visible = ref(false)
const dismissed = ref(false)
let stop: (() => void) | undefined

onMounted(() => {
  stop = onUpdateReady((ready) => {
    if (ready && !dismissed.value) visible.value = true
  })
})
onBeforeUnmount(() => stop?.())

function close() {
  dismissed.value = true
  visible.value = false
}

function refresh() {
  void applyUpdate()
}
</script>

<template>
  <div
    v-if="visible && allowed"
    class="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-xl px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] land:max-w-none"
    role="status"
  >
    <div class="flex items-center gap-2 rounded-2xl bg-sun px-3 py-2.5 text-deep shadow-lg">
      <p class="min-w-0 flex-1 text-sm font-bold leading-tight">Je tu nová verze.</p>
      <button type="button" class="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-deep px-3 text-base font-extrabold text-white" @click="refresh">
        <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4.5 12a7.5 7.5 0 0 1 12.7-5.4" />
          <path d="M17.5 4.5v4h-4" />
          <path d="M19.5 12a7.5 7.5 0 0 1-12.7 5.4" />
          <path d="M6.5 19.5v-4h4" />
        </svg>
        Obnovit
      </button>
      <button type="button" class="grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep/10" aria-label="Zavřít" @click="close">
        <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  </div>
</template>
