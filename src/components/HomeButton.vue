<script setup lang="ts">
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
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 11.5 12 4.5l8 7" />
          <path d="M6.5 10.5V19.5h11V10.5" />
        </svg>
        Domů
      </button>
    </div>
  </div>
</template>
