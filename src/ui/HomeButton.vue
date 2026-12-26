<script setup lang="ts">
import HomeIcon from './icons/HomeIcon.vue'

defineEmits<{ click: [] }>()
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-xl justify-end px-4 land:max-w-none">
    <div class="relative">
      <button
        type="button"
        class="pointer-events-auto mb-[max(1rem,env(safe-area-inset-bottom))] flex min-h-11 items-center gap-1.5 px-1 font-bold text-paper"
        @click="$emit('click')"
      >
        <HomeIcon icon-class="size-6" />
        Domů
      </button>
    </div>
  </div>
</template>
