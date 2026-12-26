<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { continentName } from '../game/continents'
import type { Continent, Mode } from '../game/types'
import { ROUND_LENGTHS, type RoundLength } from '../lib/roundLength'
import HomeButton from '../ui/HomeButton.vue'
import ScreenHeader from '../ui/ScreenHeader.vue'
import UiButton from '../ui/UiButton.vue'

const props = defineProps<{ mode: Mode; continent?: Continent }>()
defineEmits<{ home: []; start: []; pick: [length: RoundLength] }>()
const header = useTemplateRef('header')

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
  header.value?.focus({ preventScroll: true })
})
</script>

<template>
  <main class="screen gap-4 pb-16 land:gap-2 land:pt-[calc(0.5rem+16px)]">
    <ScreenHeader ref="header" :title="title" @back="$emit('home')">
      <p class="text-sea">Vyber počet otázek</p>
      <p class="mt-1 text-sm text-sea">Správné odpovědi se zapíšou do tvé sbírky.</p>
    </ScreenHeader>

    <div class="grid gap-3" role="group" aria-label="Počet otázek">
      <UiButton
        v-for="n in ROUND_LENGTHS"
        :key="n"
        class="h-16 text-xl land:h-11"
        @click="$emit('pick', n)"
      >
        {{ n }} otázek
      </UiButton>
    </div>

    <p v-if="mode === 'neighbors'" class="rounded-2xl bg-abyss px-4 py-3.5 text-paper">
      Tento kvíz je trochu jiný než ostatní. Správně může být více zemí najednou. Vždy je alespoň jedna odpověď správně. Za souseda se počítá i země spojená mostem. Označ všechny sousední země a potom klepni na Potvrdit.
    </p>
    <HomeButton @click="$emit('start')" />
  </main>
</template>
