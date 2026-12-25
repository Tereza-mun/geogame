<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import AvatarIcon from './AvatarIcon.vue'
import HomeButton from './HomeButton.vue'
import { AVATARS, MAX_NAME, cleanName, type AvatarId, type Profile } from '../lib/profile'

const props = defineProps<{ saved: Profile | null }>()
const emit = defineEmits<{ home: []; start: []; done: [profile: Profile]; reset: [] }>()
const heading = useTemplateRef('heading')
const editing = ref(!props.saved)
const name = ref(props.saved?.name ?? '')
const avatar = ref<AvatarId | null>(props.saved?.avatar ?? null)
const ready = computed(() => cleanName(name.value).length > 0 && avatar.value !== null)
const LABELS = Object.fromEntries(AVATARS.map((id, index) => [id, `Avatar ${index + 1}`])) as Record<AvatarId, string>

onMounted(() => heading.value?.focus({ preventScroll: true }))

function submit() {
  const cleaned = cleanName(name.value)
  if (!cleaned || !avatar.value) return
  emit('done', { name: cleaned, avatar: avatar.value })
}

function change() {
  editing.value = true
  name.value = props.saved?.name ?? ''
  avatar.value = props.saved?.avatar ?? null
}

function reset() {
  name.value = ''
  avatar.value = null
  editing.value = true
  emit('reset')
}
</script>

<template>
  <main class="screen relative h-dvh max-h-dvh gap-5 overflow-hidden pb-14 land:gap-2 land:pt-[calc(0.5rem+16px)]">
    <header class="flex shrink-0 items-center gap-3">
      <button type="button" class="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Zpět" @click="$emit('home')">
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <div class="min-w-0 flex-1">
        <h1 ref="heading" tabindex="-1" class="text-2xl font-extrabold land:text-xl">Druhý hráč</h1>
        <p class="text-sea">Zadej jméno a vyber avatar</p>
      </div>
    </header>

    <section v-if="saved && !editing" class="flex flex-1 flex-col gap-4 land:gap-2">
      <div class="flex items-center gap-3 rounded-2xl bg-deep-2 px-4 py-4 land:py-2">
        <AvatarIcon :avatar="saved.avatar" icon-class="size-14 shrink-0 land:size-10" />
        <div class="min-w-0">
          <p class="text-sm text-sea">Soupeř</p>
          <p class="truncate text-2xl font-extrabold land:text-xl">{{ saved.name }}</p>
        </div>
      </div>
      <button type="button" class="h-14 rounded-2xl bg-sun text-lg font-extrabold text-deep transition active:scale-[.98] land:h-11" @click="$emit('done', saved)">
        Pokračovat
      </button>
      <button type="button" class="h-14 rounded-2xl bg-deep-2 text-lg font-bold transition active:scale-[.98] land:h-11" @click="change">
        Změnit jméno a avatar
      </button>
      <button type="button" class="h-14 rounded-2xl bg-abyss text-lg font-bold transition active:scale-[.98] land:h-11" @click="reset">
        Smazat soupeře
      </button>
    </section>

    <form v-else class="flex min-h-0 flex-1 flex-col gap-5 land:gap-2" @submit.prevent="submit">
      <label class="flex shrink-0 flex-col gap-2 land:gap-1">
        <span class="font-extrabold">Jak se soupeř jmenuje?</span>
        <input
          v-model="name"
          type="text"
          name="opponent"
          autocomplete="nickname"
          :maxlength="MAX_NAME"
          class="h-14 rounded-2xl bg-paper px-4 text-lg font-bold text-deep outline-none land:h-11"
          placeholder="Přezdívka"
        />
      </label>

      <fieldset class="flex min-h-0 flex-1 flex-col">
        <legend class="mb-2 shrink-0 font-extrabold land:mb-1">Vyber avatar</legend>
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pt-1 pb-[calc(9rem+max(1rem,env(safe-area-inset-bottom)))] land:pb-[calc(4.5rem+max(0.5rem,env(safe-area-inset-bottom)))]">
          <div class="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Avatar soupeře">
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

      <div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-deep from-55% via-deep/90 to-transparent px-4 pt-10 pb-[calc(3.75rem+max(1rem,env(safe-area-inset-bottom)))] land:pt-4 land:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          class="pointer-events-auto h-14 w-full rounded-2xl bg-sun text-lg font-extrabold text-deep transition enabled:active:scale-[.98] disabled:opacity-50 land:h-11 land:w-[calc(100%-4.25rem)]"
          :disabled="!ready"
        >
          Pokračovat
        </button>
      </div>
    </form>
    <HomeButton @click="$emit('start')" />
  </main>
</template>
