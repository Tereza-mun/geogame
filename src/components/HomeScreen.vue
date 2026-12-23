<script setup lang="ts">
import { onMounted } from 'vue'
import { QUESTIONS_PER_ROUND } from '../game/questions'
import type { Mode } from '../game/types'
import { useGameStore } from '../stores/game'

defineEmits<{ start: [mode: Mode] }>()
const game = useGameStore()

const modes: { mode: Mode; title: string; text: string; image?: string }[] = [
  { mode: 'flag', title: 'Vlajky', text: 'Poznej zemi podle vlajky', image: '/flags/cz.svg' },
  { mode: 'capital', title: 'Hlavní města', text: 'Najdi správné hlavní město' },
  { mode: 'map', title: 'Mapy', text: 'Poznej zemi na mapě', image: '/maps/it.svg' },
  { mode: 'mix', title: 'Všechno dohromady', text: 'Od každého něco' },
]

onMounted(() => setTimeout(() => modes.forEach(({ mode }) => game.prepare(mode)), 200))
</script>

<template>
  <main class="screen justify-center gap-8 short:gap-4">
    <header>
      <h1 class="text-5xl font-extrabold tracking-tight">Zeměkvíz</h1>
      <p class="mt-2 text-lg text-sea">{{ QUESTIONS_PER_ROUND }} otázek. Kolik jich dáš?</p>
    </header>

    <ul class="grid gap-3">
      <li v-for="m in modes" :key="m.mode">
        <button
          type="button"
          class="flex w-full items-center gap-4 rounded-2xl bg-abyss p-3 text-left transition active:scale-[.98] hover:bg-[#071a20]"
          @click="$emit('start', m.mode)"
        >
          <span class="grid h-15 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-sea text-deep">
            <img v-if="m.image" :src="m.image" alt="" width="80" height="60" class="h-full w-full object-cover" />
            <svg v-else-if="m.mode === 'capital'" viewBox="0 0 48 48" class="h-12" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path fill="#e4572e" d="M24 5 45 15.500H3z" />
              <path d="M6.5 15.500v2a2 2 0 0 0 2 2h31a2 2 0 0 0 2-2v-2M11 19.500V35M17.5 19.500V35M24 19.500V35M30.5 19.500V35M37 19.500V35M6.5 38.500V37a2 2 0 0 1 2-2h31a2 2 0 0 1 2 2v1.5" />
              <rect x="3" y="38.5" width="42" height="5" rx="1.5" />
            </svg>
            <svg v-else viewBox="0 0 48 48" class="h-11" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path stroke="currentColor" d="M6 15h7c10 0 12 18 22 18h6m-6-6 6 6-6 6" />
              <path stroke="#e4572e" d="M6 33h7c3 0 5.5-1.7 7.5-4M27 19c2-2.3 4.5-4 8-4h6m-6-6 6 6-6 6" />
            </svg>
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-xl font-bold leading-tight">{{ m.title }}</span>
            <span class="block text-sea">{{ m.text }}</span>
          </span>
          <span v-if="game.best[m.mode]" class="shrink-0 text-right text-sm text-sea">
            Rekord
            <b class="block text-lg leading-tight text-sun">{{ game.best[m.mode] }}/{{ QUESTIONS_PER_ROUND }}</b>
          </span>
        </button>
      </li>
    </ul>
  </main>
</template>
