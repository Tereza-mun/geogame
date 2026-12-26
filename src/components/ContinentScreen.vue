<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { CONTINENTS, countriesOn } from '../game/continents'
import type { Continent } from '../game/types'
import { useGameStore } from '../stores/game'
import HomeButton from '../ui/HomeButton.vue'
import ScreenHeader from '../ui/ScreenHeader.vue'

defineEmits<{ home: []; start: []; pick: [continent: Continent] }>()
const game = useGameStore()
const header = useTemplateRef('header')

const continents = computed(() =>
  CONTINENTS.map((continent) => {
    const count = countriesOn(game.countries, continent.id).length
    return {
      ...continent,
      count,
    }
  }),
)

onMounted(() => {
  window.scrollTo(0, 0)
  header.value?.focus({ preventScroll: true })
  continents.value.forEach((continent) => game.prepare('continent', continent.id))
})
</script>

<template>
  <main class="screen gap-4 pb-16 land:gap-2 land:pt-[calc(0.5rem+16px)]">
    <ScreenHeader ref="header" title="Kontinenty" @back="$emit('home')">
      <p class="text-sea">Vyber kontinent</p>
    </ScreenHeader>

    <ul class="grid gap-3 land:gap-1.5">
      <li v-for="continent in continents" :key="continent.id">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-2xl bg-abyss px-4 py-3.5 text-left transition active:scale-[.98] hover:bg-[#071a20] land:py-1.5"
          :aria-label="continent.name"
          @click="$emit('pick', continent.id)"
        >
          <span class="min-w-0 flex-1 land:flex land:items-baseline land:justify-between land:gap-3">
            <span class="block text-lg font-bold leading-tight land:text-base">{{ continent.name }}</span>
            <span class="block text-sea land:text-sm">{{ continent.count }} zemí</span>
          </span>
        </button>
      </li>
    </ul>
    <HomeButton @click="$emit('start')" />
  </main>
</template>
