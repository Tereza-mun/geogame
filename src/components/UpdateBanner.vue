<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import CloseIcon from '../ui/icons/CloseIcon.vue'
import RefreshIcon from '../ui/icons/RefreshIcon.vue'
import IconButton from '../ui/IconButton.vue'
import UiButton from '../ui/UiButton.vue'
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
      <UiButton variant="dark" radius="xl" class="inline-flex h-11 shrink-0 items-center gap-1.5 px-3 text-base" @click="refresh">
        <RefreshIcon icon-class="size-5 shrink-0" />
        Obnovit
      </UiButton>
      <IconButton label="Zavřít" class="size-11 hover:bg-deep/10" @click="close">
        <CloseIcon icon-class="size-5" />
      </IconButton>
    </div>
  </div>
</template>
