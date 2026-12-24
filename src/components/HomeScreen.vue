<script setup lang="ts">
import { computed, onMounted } from 'vue'
import type { CollectionTheme } from '../game/collection'
import type { Mode } from '../game/types'
import { ROUND_LENGTHS } from '../lib/roundLength'
import { useGameStore } from '../stores/game'

defineEmits<{ start: [mode: Mode]; collection: [theme: CollectionTheme] }>()
const game = useGameStore()

const modes: { mode: Mode; title: string; text: string }[] = [
  { mode: 'flag', title: 'Vlajky', text: 'Najdi zemi podle vlajky' },
  { mode: 'capital', title: 'Hlavní města', text: 'Najdi hlavní město' },
  { mode: 'map', title: 'Státy na mapě', text: 'Najdi stát podle mapy' },
  { mode: 'mix', title: 'Mix otázek', text: 'Vlajky, města i mapy' },
]

const countryShare = computed(() => (game.countries.length ? game.collected / game.countries.length : 0))
const flagShare = computed(() => (game.flags.needed ? game.flags.done / game.flags.needed : 0))
const capitalShare = computed(() => (game.capitals.needed ? game.capitals.done / game.capitals.needed : 0))
const collections = computed(() => [
  {
    id: 'countries' as const,
    title: 'Země',
    done: game.collected,
    needed: game.countries.length,
    share: countryShare.value,
  },
  {
    id: 'flag' as const,
    title: 'Vlajky',
    done: game.flags.done,
    needed: game.flags.needed,
    share: flagShare.value,
  },
  {
    id: 'capital' as const,
    title: 'Hlavní města',
    done: game.capitals.done,
    needed: game.capitals.needed,
    share: capitalShare.value,
  },
])

onMounted(() => setTimeout(() => modes.forEach(({ mode }) => game.prepare(mode)), 200))
</script>

<template>
  <main class="screen home min-h-dvh gap-3 overflow-y-auto short:gap-2 md:justify-center md:gap-6">
    <header class="shrink-0">
      <h1 class="text-4xl font-extrabold tracking-tight short:text-3xl md:text-5xl">Zeměkvíz</h1>
      <p class="mt-1 text-lg text-sea md:mt-2">Vyber počet otázek</p>
    </header>

    <div class="grid shrink-0 grid-cols-2 gap-2" role="group" aria-label="Počet otázek">
      <button
        v-for="n in ROUND_LENGTHS"
        :key="n"
        type="button"
        class="h-11 rounded-xl text-lg font-bold transition short:h-10 md:h-12"
        :class="game.length === n ? 'bg-sun text-deep' : 'bg-abyss text-sea'"
        :aria-pressed="game.length === n"
        @click="game.setLength(n)"
      >
        {{ n }} otázek
      </button>
    </div>

    <ul class="grid min-h-0 flex-1 grid-rows-4 gap-2 md:flex-none md:grid-rows-none md:gap-3">
      <li v-for="m in modes" :key="m.mode" class="min-h-0 min-w-0">
        <button
          type="button"
          class="flex h-full w-full min-w-0 items-center gap-3 overflow-hidden rounded-2xl bg-abyss px-3 text-left transition active:scale-[.98] hover:bg-[#071a20] md:h-auto md:gap-4 md:p-3"
          @click="$emit('start', m.mode)"
        >
          <span class="grid h-12 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-sea text-deep short:h-10 short:w-14 md:h-15 md:w-20">
            <svg v-if="m.mode === 'flag'" viewBox="0 0 48 48" class="h-10 short:h-9" aria-hidden="true">
              <path fill="#fffdf7" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="#e4572e" d="M12 19.6c5.5-3.2 11.5.8 17.5-.8C34 17.6 38 16 42 17.4v8c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2" />
              <path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M12 7.5v33" />
            </svg>
            <svg v-else-if="m.mode === 'capital'" viewBox="0 0 48 48" class="h-10 short:h-9" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path fill="#e4572e" d="M24 5 45 15.5H3z" />
              <path d="M6.5 15.5v2a2 2 0 0 0 2 2h31a2 2 0 0 0 2-2v-2M11 19.5V35M17.5 19.5V35M24 19.5V35M30.5 19.5V35M37 19.5V35M6.5 38.5V37a2 2 0 0 1 2-2h31a2 2 0 0 1 2 2v1.5" />
              <rect x="3" y="38.5" width="42" height="5" rx="1.5" />
            </svg>
            <svg v-else-if="m.mode === 'map'" viewBox="0 0 48 48" class="h-10 short:h-9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 34.5 16 30l8 4.5 8-4.5 10 4.5" />
              <path d="M6 34.5V39l10-4.5 8 4.5 8-4.5 10 4.5V39" />
              <path fill="#e4572e" d="M24 28.5c-6.2-7.2-9-11.2-9-15.2a9 9 0 0 1 18 0c0 4-2.8 8-9 15.2z" />
              <circle cx="24" cy="13.2" r="3.1" fill="#fffdf7" stroke="none" />
            </svg>
            <svg v-else viewBox="0 0 48 48" class="h-9" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path stroke="currentColor" d="M6 15h7c10 0 12 18 22 18h6m-6-6 6 6-6 6" />
              <path stroke="#e4572e" d="M6 33h7c3 0 5.5-1.7 7.5-4M27 19c2-2.3 4.5-4 8-4h6m-6-6 6 6-6 6" />
            </svg>
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-lg font-bold leading-tight short:text-base md:text-xl">{{ m.title }}</span>
            <span class="block truncate text-sea short:text-sm">{{ m.text }}</span>
          </span>
          <!-- Always the same width, so a record appearing can't shove the text sideways. -->
          <span class="w-16 shrink-0 text-right text-sm leading-tight text-sea">
            <template v-if="game.bestFor(m.mode)">
              Rekord
              <b class="block text-base text-sun">{{ game.bestFor(m.mode) }}/{{ game.length }}</b>
            </template>
          </span>
        </button>
      </li>
    </ul>

    <section class="grid shrink-0 gap-2" aria-labelledby="collections-heading">
      <h2 id="collections-heading" class="flex items-center gap-2 text-lg font-extrabold short:text-base">
        Tvoje sbírky
      </h2>
      <button
        v-for="item in collections"
        :key="item.id"
        type="button"
        class="flex shrink-0 items-center gap-3 rounded-2xl bg-sun px-4 py-2.5 text-left text-deep transition active:scale-[.98] short:py-2 md:py-3"
        :aria-label="`${item.title}, ${item.done} z ${item.needed}`"
        @click="$emit('collection', item.id)"
      >
        <svg v-if="item.id === 'countries'" viewBox="0 0 48 48" class="h-10 w-10 shrink-0 short:h-8 short:w-8" fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 34.5 16 30l8 4.5 8-4.5 10 4.5" />
          <path d="M6 34.5V39l10-4.5 8 4.5 8-4.5 10 4.5V39" />
          <path fill="#e4572e" d="M24 28.5c-6.2-7.2-9-11.2-9-15.2a9 9 0 0 1 18 0c0 4-2.8 8-9 15.2z" />
          <circle cx="24" cy="13.2" r="3.1" fill="#fffdf7" stroke="none" />
        </svg>
        <svg v-else-if="item.id === 'flag'" viewBox="0 0 48 48" class="h-10 w-10 shrink-0 short:h-8 short:w-8" aria-hidden="true">
          <path fill="#fffdf7" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
          <path fill="#e4572e" d="M12 19.6c5.5-3.2 11.5.8 17.5-.8C34 17.6 38 16 42 17.4v8c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
          <path fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2" />
          <path fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" d="M12 7.5v33" />
        </svg>
        <svg v-else viewBox="0 0 48 48" class="h-10 w-10 shrink-0 short:h-8 short:w-8" fill="none" stroke="#12363f" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path fill="#e4572e" d="M24 5 45 15.5H3z" />
          <path d="M6.5 15.5v2a2 2 0 0 0 2 2h31a2 2 0 0 0 2-2v-2M11 19.5V35M17.5 19.5V35M24 19.5V35M30.5 19.5V35M37 19.5V35M6.5 38.5V37a2 2 0 0 1 2-2h31a2 2 0 0 1 2 2v1.5" />
          <rect x="3" y="38.5" width="42" height="5" rx="1.5" />
        </svg>
        <span class="min-w-0 flex-1">
          <span class="flex items-baseline justify-between gap-2">
            <span class="text-lg font-extrabold leading-tight short:text-base">{{ item.title }}</span>
            <span class="shrink-0 text-sm font-bold">{{ item.done }}/{{ item.needed }}</span>
          </span>
          <span class="mt-1 block h-2 overflow-hidden rounded-full bg-deep/20">
            <span class="block h-full origin-left rounded-full bg-deep transition-transform" :style="{ transform: `scaleX(${item.share})` }" />
          </span>
        </span>
        <svg viewBox="0 0 24 24" class="size-6 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </button>
    </section>
  </main>
</template>
