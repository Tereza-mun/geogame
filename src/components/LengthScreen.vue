<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { continentName } from '../game/continents'
import type { Continent, Mode } from '../game/types'
import { ROUND_LENGTHS, type RoundLength } from '../lib/roundLength'
import HomeButton from './HomeButton.vue'

const props = defineProps<{ mode: Mode; continent?: Continent }>()
defineEmits<{ home: []; start: []; pick: [length: RoundLength] }>()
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
  <main class="screen gap-4 pb-16 land:gap-2 land:pt-[calc(0.5rem+16px)]">
    <header class="flex items-center gap-3">
      <button type="button" class="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Zpět" @click="$emit('home')">
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <div class="min-w-0 flex-1">
        <h1 ref="heading" tabindex="-1" class="text-2xl font-extrabold">{{ title }}</h1>
        <p class="text-sea">Vyber počet otázek</p>
        <p class="mt-1 text-sm text-sea">Správné odpovědi se zapíšou do tvé sbírky.</p>
      </div>
    </header>

    <div class="grid gap-3" role="group" aria-label="Počet otázek">
      <button
        v-for="n in ROUND_LENGTHS"
        :key="n"
        type="button"
        class="h-16 rounded-2xl bg-sun text-xl font-extrabold text-deep transition active:scale-[.98] land:h-11"
        @click="$emit('pick', n)"
      >
        {{ n }} otázek
      </button>
    </div>

    <p v-if="mode === 'neighbors'" class="rounded-2xl bg-abyss px-4 py-3.5 text-paper">
      Tento kvíz je trochu jiný než ostatní. Správně může být více zemí najednou. Vždy je alespoň jedna odpověď správně. Za souseda se počítá i země spojená mostem. Označ všechny sousední země a potom klepni na Potvrdit.
    </p>
    <HomeButton @click="$emit('start')" />
  </main>
</template>
