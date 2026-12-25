<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import AvatarIcon from './AvatarIcon.vue'
import { AVATARS, MAX_NAME, cleanName, type AvatarId, type Profile } from '../lib/profile'

const emit = defineEmits<{ done: [profile: Profile] }>()
const heading = useTemplateRef('heading')
const name = ref('')
const avatar = ref<AvatarId | null>(null)
const ready = computed(() => cleanName(name.value).length > 0 && avatar.value !== null)

const LABELS = Object.fromEntries(AVATARS.map((id, index) => [id, `Avatar ${index + 1}`])) as Record<AvatarId, string>

onMounted(() => heading.value?.focus({ preventScroll: true }))

function submit() {
  const cleaned = cleanName(name.value)
  if (!cleaned || !avatar.value) return
  emit('done', { name: cleaned, avatar: avatar.value })
}
</script>

<template>
  <main class="screen relative h-dvh max-h-dvh gap-5 overflow-hidden pt-[calc(max(4.25rem,calc(env(safe-area-inset-top)+2.5rem))+16px)] land:gap-2 land:pt-[calc(0.5rem+16px)]">
    <header class="shrink-0">
      <h1 ref="heading" tabindex="-1" class="text-4xl font-extrabold tracking-tight land:text-2xl">Vítej v Zeměkvízu</h1>
      <p class="mt-3 text-lg text-sea land:mt-1 land:text-base">Zjisti, jaké máš znalosti o&nbsp;zemích světa, sbírej kolekce nebo se poměř s&nbsp;kamarády.</p>
    </header>

    <form class="flex min-h-0 flex-1 flex-col gap-5 land:gap-2" @submit.prevent="submit">
      <input
        v-model="name"
        type="text"
        name="name"
        autocomplete="nickname"
        aria-label="Přezdívka"
        :maxlength="MAX_NAME"
        class="h-14 shrink-0 rounded-2xl bg-paper px-4 text-lg font-bold text-deep outline-none land:h-11"
        placeholder="Přezdívka"
      />

      <fieldset class="flex min-h-0 flex-1 flex-col pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.5rem))]">
        <legend class="mb-2 shrink-0 font-extrabold land:mb-1">Vyber si avatar</legend>
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pt-1 pb-[calc(5.5rem+max(1rem,env(safe-area-inset-bottom)))] land:pb-[calc(4.25rem+max(0.5rem,env(safe-area-inset-bottom)))]">
          <div class="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Avatar">
            <button
              v-for="item in AVATARS"
              :key="item"
              type="button"
              class="grid place-items-center rounded-2xl p-1.5 transition active:scale-[.98] land:p-1"
              :class="avatar === item ? 'bg-sun' : 'bg-abyss'"
              role="radio"
              :aria-checked="avatar === item"
              :aria-label="LABELS[item]"
              @click="avatar = item"
            >
              <AvatarIcon :avatar="item" icon-class="size-14 land:size-10" />
            </button>
          </div>
        </div>
      </fieldset>

      <div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-deep/75 via-deep/35 to-transparent px-4 pt-10 pb-[max(1rem,env(safe-area-inset-bottom))] land:pt-6 land:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          class="pointer-events-auto h-14 w-full rounded-2xl bg-sun text-lg font-extrabold text-deep transition enabled:active:scale-[.98] disabled:bg-sun/55 disabled:text-deep/70 land:h-12"
          :disabled="!ready"
        >
          Pokračovat
        </button>
      </div>
    </form>
  </main>
</template>
