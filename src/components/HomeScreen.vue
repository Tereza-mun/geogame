<script setup lang="ts">
import { onMounted } from 'vue'
import type { Mode } from '../game/types'
import { ROUND_LENGTHS } from '../lib/roundLength'
import { useGameStore } from '../stores/game'

defineEmits<{ start: [mode: Mode]; collection: [] }>()
const game = useGameStore()

const modes: { mode: Mode; title: string; text: string }[] = [
  { mode: 'flag', title: 'Vlajky', text: 'Poznej zemi podle vlajky' },
  { mode: 'capital', title: 'Hlavní města', text: 'Najdi správné hlavní město' },
  { mode: 'map', title: 'Mapy', text: 'Poznej zemi na mapě' },
  { mode: 'mix', title: 'Mix otázek', text: 'Vlajky, města i mapy' },
]

onMounted(() => setTimeout(() => modes.forEach(({ mode }) => game.prepare(mode)), 200))
</script>

<template>
  <main class="screen justify-center gap-5 short:gap-3">
    <header>
      <h1 class="text-5xl font-extrabold tracking-tight short:text-4xl">Zeměkvíz</h1>
      <p class="mt-2 text-lg text-sea short:mt-1">{{ game.length }} otázek. Kolik jich dáš?</p>
    </header>

    <div class="grid grid-cols-2 gap-2" role="group" aria-label="Délka hry">
      <button
        v-for="n in ROUND_LENGTHS"
        :key="n"
        type="button"
        class="h-12 rounded-xl text-lg font-bold transition"
        :class="game.length === n ? 'bg-sun text-deep' : 'bg-abyss text-sea'"
        :aria-pressed="game.length === n"
        @click="game.setLength(n)"
      >
        {{ n }} otázek
      </button>
    </div>

    <ul class="grid gap-3">
      <li v-for="m in modes" :key="m.mode">
        <button
          type="button"
          class="flex w-full items-center gap-4 rounded-2xl bg-abyss p-3 text-left transition active:scale-[.98] hover:bg-[#071a20] short:gap-3 short:p-2"
          @click="$emit('start', m.mode)"
        >
          <span class="grid h-15 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-sea text-deep short:h-12 short:w-16">
            <svg v-if="m.mode === 'flag'" viewBox="0 0 48 48" class="h-12" aria-hidden="true">
              <path fill="#fffdf7" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="#e4572e" d="M12 19.6c5.5-3.2 11.5.8 17.5-.8C34 17.6 38 16 42 17.4v8c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2" />
              <path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M12 7.5v33" />
            </svg>
            <svg v-else-if="m.mode === 'capital'" viewBox="0 0 48 48" class="h-12" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path fill="#e4572e" d="M24 5 45 15.5H3z" />
              <path d="M6.5 15.5v2a2 2 0 0 0 2 2h31a2 2 0 0 0 2-2v-2M11 19.5V35M17.5 19.5V35M24 19.5V35M30.5 19.5V35M37 19.5V35M6.5 38.5V37a2 2 0 0 1 2-2h31a2 2 0 0 1 2 2v1.5" />
              <rect x="3" y="38.5" width="42" height="5" rx="1.5" />
            </svg>
            <svg v-else-if="m.mode === 'map'" viewBox="0 0 48 48" class="h-12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 34.5 16 30l8 4.5 8-4.5 10 4.5" />
              <path d="M6 34.5V39l10-4.5 8 4.5 8-4.5 10 4.5V39" />
              <path fill="#e4572e" d="M24 28.5c-6.2-7.2-9-11.2-9-15.2a9 9 0 0 1 18 0c0 4-2.8 8-9 15.2z" />
              <circle cx="24" cy="13.2" r="3.1" fill="#fffdf7" stroke="none" />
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
          <span v-if="game.bestFor(m.mode)" class="shrink-0 text-right text-sm text-sea">
            Rekord
            <b class="block text-lg leading-tight text-sun">{{ game.bestFor(m.mode) }}/{{ game.length }}</b>
          </span>
        </button>
      </li>
    </ul>

    <button type="button" class="flex items-center justify-between rounded-2xl bg-deep-2 px-4 py-3 text-left short:py-2" @click="$emit('collection')">
      <span>
        <span class="block text-lg font-bold">Sbírka zemí</span>
        <span class="text-sea">{{ game.collected }} ze {{ game.countries.length }} zemí</span>
      </span>
      <span class="text-2xl text-sun" aria-hidden="true">›</span>
    </button>
  </main>
</template>
