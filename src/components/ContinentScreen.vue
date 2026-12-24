<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { CONTINENTS, countriesOn } from '../game/continents'
import type { Continent } from '../game/types'
import { useGameStore } from '../stores/game'

defineEmits<{ home: []; pick: [continent: Continent] }>()
const game = useGameStore()
const heading = useTemplateRef('heading')

const continents = computed(() =>
  CONTINENTS.map((continent) => {
    const count = countriesOn(game.countries, continent.id).length
    return {
      ...continent,
      count,
      questions: Math.min(game.length, count),
      best: game.bestFor('continent', continent.id),
    }
  }),
)

onMounted(() => {
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
  continents.value.forEach((continent) => game.prepare('continent', continent.id))
})
</script>

<template>
  <main class="screen gap-4">
    <header class="flex items-center gap-3">
      <button type="button" class="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Zpět" @click="$emit('home')">
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <div class="min-w-0 flex-1">
        <h1 ref="heading" tabindex="-1" class="text-2xl font-extrabold">Kontinenty</h1>
        <p class="text-sea">Vyber kontinent</p>
      </div>
    </header>

    <ul class="grid gap-3">
      <li v-for="continent in continents" :key="continent.id">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-2xl bg-abyss px-4 py-3.5 text-left transition active:scale-[.98] hover:bg-[#071a20]"
          :aria-label="`${continent.name}, ${continent.questions} otázek`"
          @click="$emit('pick', continent.id)"
        >
          <span class="min-w-0 flex-1">
            <span class="block text-lg font-bold leading-tight">{{ continent.name }}</span>
            <span class="block text-sea">{{ continent.count }} zemí · {{ continent.questions }} otázek</span>
          </span>
          <span class="w-16 shrink-0 text-right text-sm leading-tight text-sea">
            <template v-if="continent.best">
              Rekord
              <b class="block text-base text-sun">{{ continent.best }}/{{ continent.questions }}</b>
            </template>
          </span>
        </button>
      </li>
    </ul>
  </main>
</template>
