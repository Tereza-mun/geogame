<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { continentName } from '../game/continents'
import type { Continent, Mode } from '../game/types'
import HomeButton from '../ui/HomeButton.vue'
import PeopleIcon from '../ui/icons/PeopleIcon.vue'
import PersonIcon from '../ui/icons/PersonIcon.vue'
import ScreenHeader from '../ui/ScreenHeader.vue'

const props = defineProps<{ mode: Mode; continent?: Continent }>()
defineEmits<{ home: []; start: []; pick: [duo: boolean] }>()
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
  <main class="screen gap-4 pb-16">
    <ScreenHeader ref="header" :title="title" @back="$emit('home')">
      <p class="text-sea">Kdo bude hrát?</p>
    </ScreenHeader>

    <div class="grid gap-3" role="group" aria-label="Počet hráčů">
      <button type="button" class="rounded-2xl bg-sun px-4 py-4 text-left text-deep transition active:scale-[.98]" @click="$emit('pick', false)">
        <span class="flex items-center gap-2 text-xl font-extrabold">
          <PersonIcon icon-class="size-6 shrink-0" />
          Jeden hráč
        </span>
        <span class="mt-1 block font-semibold">Hraješ sám a správné odpovědi se ti ukládají do kolekce.</span>
      </button>
      <button type="button" class="rounded-2xl bg-sun px-4 py-4 text-left text-deep transition active:scale-[.98]" @click="$emit('pick', true)">
        <span class="flex items-center gap-2 text-xl font-extrabold">
          <PeopleIcon icon-class="size-6" />
          Dva hráči
        </span>
        <span class="mt-1 block font-semibold">Střídáte se a každý dostane 10 otázek. Odpovědi se do kolekce nezapisují.</span>
      </button>
    </div>
    <HomeButton @click="$emit('start')" />
  </main>
</template>
