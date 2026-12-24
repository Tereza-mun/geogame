<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { continentName } from '../game/continents'
import type { Continent, Mode } from '../game/types'
import HomeButton from './HomeButton.vue'

const props = defineProps<{ mode: Mode; continent?: Continent }>()
defineEmits<{ home: []; start: []; pick: [duo: boolean] }>()
const heading = useTemplateRef('heading')

const TITLES: Record<Mode, string> = {
  flag: 'Vlajky',
  capital: 'Hlavní města',
  map: 'Státy na mapě',
  currency: 'Měny',
  neighbors: 'Sousední země',
  continent: 'Kontinent',
  mix: 'Mix otázek',
}

const title = computed(() => (props.continent ? continentName(props.continent) : TITLES[props.mode]))

onMounted(() => {
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
})
</script>

<template>
  <main class="screen gap-4 pb-16">
    <header class="flex items-center gap-3">
      <button type="button" class="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Zpět" @click="$emit('home')">
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <div class="min-w-0 flex-1">
        <h1 ref="heading" tabindex="-1" class="text-2xl font-extrabold">{{ title }}</h1>
        <p class="text-sea">Kdo bude hrát?</p>
      </div>
    </header>

    <div class="grid gap-3" role="group" aria-label="Počet hráčů">
      <button type="button" class="rounded-2xl bg-sun px-4 py-4 text-left text-deep transition active:scale-[.98]" @click="$emit('pick', false)">
        <span class="flex items-center gap-2 text-xl font-extrabold">
          <svg viewBox="0 0 24 24" class="size-6 shrink-0" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="3.25" />
            <path d="M5.5 19.25c.7-3.2 3.2-5 6.5-5s5.8 1.8 6.5 5" />
          </svg>
          Jeden hráč
        </span>
        <span class="mt-1 block font-semibold">Hraješ sám a správné odpovědi se ti ukládají do kolekce.</span>
      </button>
      <button type="button" class="rounded-2xl bg-sun px-4 py-4 text-left text-deep transition active:scale-[.98]" @click="$emit('pick', true)">
        <span class="flex items-center gap-2 text-xl font-extrabold">
          <span class="flex shrink-0 items-center" aria-hidden="true">
            <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="3.25" />
              <path d="M5.5 19.25c.7-3.2 3.2-5 6.5-5s5.8 1.8 6.5 5" />
            </svg>
            <svg viewBox="0 0 24 24" class="-ml-1.5 size-6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="3.25" />
              <path d="M5.5 19.25c.7-3.2 3.2-5 6.5-5s5.8 1.8 6.5 5" />
            </svg>
          </span>
          Dva hráči
        </span>
        <span class="mt-1 block font-semibold">Střídáte se a každý dostane 10 otázek. Odpovědi se do kolekce nezapisují.</span>
      </button>
    </div>
    <HomeButton @click="$emit('start')" />
  </main>
</template>
