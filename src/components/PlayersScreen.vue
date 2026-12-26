<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { continentName } from '../game/continents'
import type { Continent, Mode } from '../game/types'
import HomeButton from '../ui/HomeButton.vue'
import PeopleIcon from '../ui/icons/PeopleIcon.vue'
import ScreenHeader from '../ui/ScreenHeader.vue'

const props = defineProps<{ mode: Mode; continent?: Continent }>()
defineEmits<{ home: []; start: []; pick: [count: number] }>()
const header = useTemplateRef('header')

const TITLES: Record<Mode, string> = {
  flag: 'Vlajky',
  capital: 'Hlavní města',
  map: 'Státy na mapě',
  currency: 'Měny',
  language: 'Jazyky',
  neighbors: 'Sousední země',
  continent: 'Kontinent',
  mix: 'Mix otázek',
}

const title = computed(() => (props.continent ? continentName(props.continent) : TITLES[props.mode]))

const choices = [
  { count: 1, label: 'Jeden hráč', text: 'Hraješ sám a správné odpovědi se ti ukládají do kolekce.' },
  { count: 2, label: 'Dva hráči', text: 'Střídáte se a každý dostane 10 otázek. Odpovědi se do kolekce nezapisují.' },
  { count: 3, label: 'Tři hráči', text: 'Střídáte se a každý dostane 7 otázek. Odpovědi se do kolekce nezapisují.' },
  { count: 4, label: 'Čtyři hráči', text: 'Střídáte se a každý dostane 5 otázek. Odpovědi se do kolekce nezapisují.' },
]

onMounted(() => {
  window.scrollTo(0, 0)
  header.value?.focus({ preventScroll: true })
})
</script>

<template>
  <main class="screen gap-4 pb-16 short:gap-3">
    <ScreenHeader ref="header" :title="title" @back="$emit('home')">
      <p class="text-sea">Kdo bude hrát?</p>
    </ScreenHeader>

    <div class="grid gap-3 short:gap-2" role="group" aria-label="Počet hráčů">
      <button
        v-for="choice in choices"
        :key="choice.count"
        type="button"
        class="rounded-2xl bg-sun px-4 py-4 text-left text-deep transition active:scale-[.98] short:py-3"
        :aria-label="`${choice.label}. ${choice.text}`"
        @click="$emit('pick', choice.count)"
      >
        <PeopleIcon :count="choice.count" icon-class="size-6" />
        <span class="mt-2 block font-semibold short:mt-1 short:text-sm">{{ choice.text }}</span>
      </button>
    </div>
    <HomeButton @click="$emit('start')" />
  </main>
</template>
