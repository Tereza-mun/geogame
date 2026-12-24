<script setup lang="ts">
import { computed, onMounted } from 'vue'
import CurrencyIcon from './CurrencyIcon.vue'
import type { CollectionTheme } from '../game/collection'
import type { Mode } from '../game/types'
import { ROUND_LENGTHS } from '../lib/roundLength'
import { useGameStore } from '../stores/game'

defineEmits<{ start: [mode: Mode]; collection: [theme: CollectionTheme]; continents: [] }>()
const game = useGameStore()

const modes: { mode: Mode; title: string; text: string }[] = [
  { mode: 'flag', title: 'Vlajky', text: 'Najdi zemi podle vlajky' },
  { mode: 'capital', title: 'Hlavní města', text: 'Najdi hlavní město' },
  { mode: 'map', title: 'Státy na mapě', text: 'Najdi stát podle mapy' },
  { mode: 'currency', title: 'Měny', text: 'Najdi měnu země' },
  { mode: 'continent', title: 'Kontinenty', text: 'Vyber jeden kontinent' },
  { mode: 'mix', title: 'Mix otázek', text: 'Vlajky, města, mapy i měny' },
]

const collections = computed(() => [
  {
    id: 'flag' as const,
    title: 'Vlajky',
    done: game.flags.done,
    needed: game.flags.needed,
  },
  {
    id: 'capital' as const,
    title: 'Města',
    done: game.capitals.done,
    needed: game.capitals.needed,
  },
  {
    id: 'countries' as const,
    title: 'Státy',
    done: game.maps.done,
    needed: game.maps.needed,
  },
  {
    id: 'currency' as const,
    title: 'Měny',
    done: game.currencies.done,
    needed: game.currencies.needed,
  },
  {
    id: 'continent' as const,
    title: 'Kontinenty',
    done: game.continents.done,
    needed: game.continents.needed,
  },
])

onMounted(() =>
  setTimeout(() => modes.forEach(({ mode }) => mode !== 'continent' && game.prepare(mode)), 200),
)
</script>

<template>
  <main class="screen home gap-4 short:gap-3 land:grid land:grid-cols-[minmax(0,1fr)_18rem] land:grid-rows-[auto_minmax(0,1fr)_auto] land:gap-x-4 land:gap-y-2 md:justify-center md:gap-6">
    <header class="shrink-0 land:self-center">
      <h1 class="text-4xl font-extrabold tracking-tight short:text-3xl land:text-3xl md:text-5xl">Zeměkvíz</h1>
      <p class="mt-1 text-lg text-sea land:hidden md:mt-2">Vyber počet otázek</p>
    </header>

    <div class="grid shrink-0 grid-cols-2 gap-2 land:w-72 land:self-center" role="group" aria-label="Počet otázek">
      <button
        v-for="n in ROUND_LENGTHS"
        :key="n"
        type="button"
        class="h-10 rounded-xl text-base font-bold transition short:h-9 land:h-9 md:h-10"
        :class="game.length === n ? 'bg-sun text-deep' : 'bg-abyss text-sea'"
        :aria-pressed="game.length === n"
        @click="game.setLength(n)"
      >
        {{ n }} otázek
      </button>
    </div>

    <ul class="grid min-h-0 flex-1 grid-rows-6 gap-2 short:gap-1.5 land:col-span-2 land:grid-cols-3 land:grid-rows-2 land:gap-2 md:flex-[0_1_auto] md:gap-2">
      <li v-for="m in modes" :key="m.mode" class="min-h-0 min-w-0">
        <button
          type="button"
          class="flex h-full min-h-0 w-full min-w-0 items-stretch gap-3 overflow-hidden rounded-2xl bg-abyss text-left transition active:scale-[.98] hover:bg-[#071a20] land:min-h-14"
          @click="m.mode === 'continent' ? $emit('continents') : $emit('start', m.mode)"
        >
          <span class="grid h-full w-[4.5rem] shrink-0 place-items-center overflow-hidden rounded-l-2xl rounded-r-none bg-sea text-deep short:w-16 land:w-14">
            <svg v-if="m.mode === 'flag'" viewBox="0 0 48 48" class="h-11 short:h-9 land:h-8" aria-hidden="true">
              <path fill="#fffdf7" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="#e4572e" d="M12 19.6c5.5-3.2 11.5.8 17.5-.8C34 17.6 38 16 42 17.4v8c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2" />
              <path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M12 7.5v33" />
            </svg>
            <svg v-else-if="m.mode === 'capital'" viewBox="0 0 48 48" class="h-11 short:h-9 land:h-8" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path fill="#e4572e" d="M24 5 45 15.5H3z" />
              <path d="M6.5 15.5v2a2 2 0 0 0 2 2h31a2 2 0 0 0 2-2v-2M11 19.5V35M17.5 19.5V35M24 19.5V35M30.5 19.5V35M37 19.5V35M6.5 38.5V37a2 2 0 0 1 2-2h31a2 2 0 0 1 2 2v1.5" />
              <rect x="3" y="38.5" width="42" height="5" rx="1.5" />
            </svg>
            <svg v-else-if="m.mode === 'map'" viewBox="0 0 48 48" class="h-11 short:h-9 land:h-8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 34.5 16 30l8 4.5 8-4.5 10 4.5" />
              <path d="M6 34.5V39l10-4.5 8 4.5 8-4.5 10 4.5V39" />
              <path fill="#e4572e" d="M24 28.5c-6.2-7.2-9-11.2-9-15.2a9 9 0 0 1 18 0c0 4-2.8 8-9 15.2z" />
              <circle cx="24" cy="13.2" r="3.1" fill="#fffdf7" stroke="none" />
            </svg>
            <CurrencyIcon v-else-if="m.mode === 'currency'" icon-class="h-10 w-9 short:h-9 short:w-8 land:h-8 land:w-7" />
            <svg v-else-if="m.mode === 'continent'" viewBox="0 0 48 48" class="h-11 short:h-9 land:h-8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="24" cy="24" r="16" />
              <path d="M8.5 24h31M24 8.5c4.2 4.4 6.4 9.6 6.4 15.5S28.2 35.1 24 39.5C19.8 35.1 17.6 29.9 17.6 24S19.8 12.9 24 8.5" />
              <path fill="#e4572e" stroke="none" d="M18.2 16.2c2.4-1.1 4.2.2 5.4 1.8 1.4-2.2 3.8-2.6 5.6-1.2 1.2 2.4-.2 4.2-1.8 5.2-2.2.6-4.4-.4-5.8-1.8-1.6.8-3.2.2-3.4-1.6.2-1.2.8-1.8 0-2.4z" />
            </svg>
            <svg v-else viewBox="0 0 48 48" class="h-10 short:h-9 land:h-8" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path stroke="currentColor" d="M6 15h7c10 0 12 18 22 18h6m-6-6 6 6-6 6" />
              <path stroke="#e4572e" d="M6 33h7c3 0 5.5-1.7 7.5-4M27 19c2-2.3 4.5-4 8-4h6m-6-6 6 6-6 6" />
            </svg>
          </span>
          <span class="min-w-0 flex-1 self-center py-3 land:py-2">
            <span class="block text-lg font-bold leading-tight short:text-base land:text-base md:text-xl">{{ m.title }}</span>
            <span class="hidden truncate text-sea land:hidden md:block">{{ m.text }}</span>
          </span>
          <!-- Always the same width, so a record appearing can't shove the text sideways. -->
          <span class="w-16 shrink-0 self-center pr-3 text-right text-sm leading-tight text-sea land:w-14 land:pr-2">
            <template v-if="m.mode !== 'continent' && game.bestFor(m.mode)">
              Rekord
              <b class="block text-base text-sun">{{ game.bestFor(m.mode) }}/{{ game.length }}</b>
            </template>
          </span>
        </button>
      </li>
    </ul>

    <section class="shrink-0 land:col-span-2" aria-labelledby="collections-heading">
      <h2 id="collections-heading" class="mb-2 text-lg font-extrabold short:mb-1.5 short:text-base land:mb-1 land:text-base">
        Tvoje sbírky
      </h2>
      <div class="flex gap-2">
        <button
          v-for="item in collections"
          :key="item.id"
          type="button"
          class="relative grid min-w-0 flex-1 grid-rows-[2.25rem_1rem_1rem] items-center justify-items-center gap-1 overflow-visible rounded-2xl bg-sun px-0.5 py-2.5 text-center text-deep transition active:scale-[.98] short:grid-rows-[2rem_1rem_1rem] short:py-2 land:grid-rows-[1.75rem_1rem_1rem] land:py-1.5 md:gap-1.5 md:px-2 md:py-3"
          :aria-label="item.done === item.needed ? `${item.title}, ${item.done} z ${item.needed}, kompletní` : `${item.title}, ${item.done} z ${item.needed}`"
          @click="$emit('collection', item.id)"
        >
          <span
            v-if="item.done === item.needed"
            class="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-[#3dbe74] text-white md:size-5"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" class="size-2.5 md:size-3" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="m5 13 5 5L20 7" />
            </svg>
          </span>
          <span class="grid h-full w-full place-items-center">
            <svg v-if="item.id === 'countries'" viewBox="0 0 48 48" class="h-8 w-8 shrink-0 short:h-7 short:w-7" fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 34.5 16 30l8 4.5 8-4.5 10 4.5" />
              <path d="M6 34.5V39l10-4.5 8 4.5 8-4.5 10 4.5V39" />
              <path fill="#e4572e" d="M24 28.5c-6.2-7.2-9-11.2-9-15.2a9 9 0 0 1 18 0c0 4-2.8 8-9 15.2z" />
              <circle cx="24" cy="13.2" r="3.1" fill="#fffdf7" stroke="none" />
            </svg>
            <svg v-else-if="item.id === 'flag'" viewBox="0 0 48 48" class="h-8 w-8 shrink-0 short:h-7 short:w-7" aria-hidden="true">
              <path fill="#fffdf7" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="#e4572e" d="M12 19.6c5.5-3.2 11.5.8 17.5-.8C34 17.6 38 16 42 17.4v8c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2" />
              <path fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" d="M12 7.5v33" />
            </svg>
            <svg v-else-if="item.id === 'capital'" viewBox="0 0 48 48" class="h-8 w-8 shrink-0 short:h-7 short:w-7" fill="none" stroke="#12363f" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path fill="#e4572e" d="M24 5 45 15.5H3z" />
              <path d="M6.5 15.5v2a2 2 0 0 0 2 2h31a2 2 0 0 0 2-2v-2M11 19.5V35M17.5 19.5V35M24 19.5V35M30.5 19.5V35M37 19.5V35M6.5 38.5V37a2 2 0 0 1 2-2h31a2 2 0 0 1 2 2v1.5" />
              <rect x="3" y="38.5" width="42" height="5" rx="1.5" />
            </svg>
            <CurrencyIcon v-else-if="item.id === 'currency'" icon-class="h-9 w-8 shrink-0 short:h-8 short:w-7" />
            <svg v-else viewBox="0 0 48 48" class="h-8 w-8 shrink-0 short:h-7 short:w-7" fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="24" cy="24" r="16" />
              <path d="M8.5 24h31M24 8.5c4.2 4.4 6.4 9.6 6.4 15.5S28.2 35.1 24 39.5C19.8 35.1 17.6 29.9 17.6 24S19.8 12.9 24 8.5" />
              <path fill="#e4572e" stroke="none" d="M18.2 16.2c2.4-1.1 4.2.2 5.4 1.8 1.4-2.2 3.8-2.6 5.6-1.2 1.2 2.4-.2 4.2-1.8 5.2-2.2.6-4.4-.4-5.8-1.8-1.6.8-3.2.2-3.4-1.6.2-1.2.8-1.8 0-2.4z" />
            </svg>
          </span>
          <span class="flex h-full w-full items-center justify-center text-[clamp(0.5rem,2.7vw,0.875rem)] font-extrabold leading-none">{{ item.title }}</span>
          <span class="flex h-full items-center text-[10px] font-bold tabular-nums leading-none md:text-xs">{{ item.done }}/{{ item.needed }}</span>
        </button>
      </div>
    </section>
  </main>
</template>
