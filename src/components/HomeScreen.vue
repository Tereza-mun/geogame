<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import AvatarIcon from './AvatarIcon.vue'
import CurrencyIcon from './CurrencyIcon.vue'
import QuizIcon from './QuizIcon.vue'
import type { CollectionTheme } from '../game/collection'
import type { Mode } from '../game/types'
import { winRate } from '../lib/matchStats'
import { MAX_NAME, cleanName, type Profile } from '../lib/profile'
import { useGameStore } from '../stores/game'

const props = defineProps<{ profile: Profile }>()
const game = useGameStore()
const showStats = ref(false)
const showName = ref(false)
const draftName = ref('')
const nameInput = useTemplateRef<HTMLInputElement>('nameInput')
const rate = computed(() => winRate(game.matches ?? { wins: 0, played: 0, ties: 0 }))
const canSaveName = computed(() => cleanName(draftName.value).length > 0)

function closeStats() {
  showStats.value = false
}

async function openName() {
  draftName.value = props.profile.name
  showName.value = true
  await nextTick()
  nameInput.value?.focus()
  nameInput.value?.select()
}

function closeName() {
  showName.value = false
}

function saveName() {
  const name = cleanName(draftName.value)
  if (!name) return
  emit('rename', { name, avatar: props.profile.avatar })
  closeName()
}

function onStatsKey(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (showName.value) closeName()
  else closeStats()
}

const themes: { mode: Mode; title: string; text: string }[] = [
  { mode: 'flag', title: 'Vlajky', text: 'Najdi zemi podle vlajky' },
  { mode: 'capital', title: 'Hlavní města', text: 'Najdi hlavní město' },
  { mode: 'map', title: 'Státy', text: 'Najdi stát podle mapy' },
  { mode: 'currency', title: 'Měny', text: 'Najdi měnu země' },
  { mode: 'continent', title: 'Podle kontinentu', text: 'Vyber kontinent' },
  { mode: 'neighbors', title: 'Sousední země', text: 'Urči sousední země' },
]

const emit = defineEmits<{ start: [mode: Mode]; collection: [theme: CollectionTheme]; continents: []; rename: [profile: Profile] }>()

function openTheme(mode: Mode) {
  if (mode === 'continent') emit('continents')
  else emit('start', mode)
}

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
  {
    id: 'neighbors' as const,
    title: 'Sousedé',
    done: game.neighbors.done,
    needed: game.neighbors.needed,
  },
])

onMounted(() => {
  window.scrollTo(0, 0)
  window.addEventListener('keydown', onStatsKey)
  setTimeout(() => ['flag', 'capital', 'map', 'currency', 'neighbors', 'mix'].forEach((mode) => game.prepare(mode as Mode)), 200)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onStatsKey))
</script>

<template>
  <main class="screen home gap-3 short:gap-2 land:gap-1 md:justify-center md:gap-5">
    <header class="flex shrink-0 flex-col gap-2 land:flex-row land:items-center land:justify-between land:gap-3">
      <div class="order-1 flex min-w-0 justify-end land:order-2 land:max-w-[58%]">
        <div
          class="flex min-w-0 max-w-full items-center gap-1.5 rounded-full bg-abyss py-0.5 pl-1 md:gap-2 md:py-1 md:pl-1.5"
          :class="(game.matches?.played ?? 0) > 0 ? 'pr-1' : 'pr-2.5'"
        >
          <button
            type="button"
            class="flex min-w-0 items-center gap-1.5 rounded-full py-0.5 pr-1 text-left md:gap-2"
            aria-label="Změnit přezdívku"
            @click="openName"
          >
            <AvatarIcon :avatar="profile.avatar" icon-class="size-6 shrink-0 rounded-full md:size-7" />
            <span class="min-w-0 truncate text-sm font-extrabold md:text-base">{{ profile.name }}</span>
          </button>
          <button
            v-if="(game.matches?.played ?? 0) > 0"
            type="button"
            class="flex h-7 shrink-0 items-center gap-0.5 rounded-full px-1.5 text-sun hover:bg-deep md:h-8"
            :aria-label="`Výhry: ${game.matches?.wins ?? 0}. Zobrazit statistiky zápasů`"
            @click="showStats = true"
          >
            <svg viewBox="0 0 64 64" class="size-4 shrink-0 md:size-5" aria-hidden="true">
              <path fill="#ffc84a" d="M20 8h24v6h8a8 8 0 0 1-8 12.6A14 14 0 0 1 34 38v6h8v6H22v-6h8v-6a14 14 0 0 1-10-11.4A8 8 0 0 1 12 14h8V8z" />
              <path fill="#e4572e" d="M24 50h16v6H24z" />
              <path fill="none" stroke="#12363f" stroke-width="2.5" d="M20 14h-6a4 4 0 0 0 4 8M44 14h6a4 4 0 0 1-4 8" />
            </svg>
            <span class="text-sm font-extrabold tabular-nums text-paper">{{ game.matches?.wins ?? 0 }}</span>
          </button>
        </div>
      </div>
      <h1 class="order-2 text-4xl font-extrabold tracking-tight short:text-3xl land:order-1 land:text-3xl md:text-5xl">Zeměkvíz</h1>
    </header>

    <div class="flex min-h-0 flex-col gap-4 overflow-y-auto land:grid land:min-h-0 land:flex-1 land:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.9fr)] land:items-stretch land:gap-3 land:overflow-hidden md:overflow-visible short:gap-3">
      <section class="flex min-h-0 flex-col gap-2 land:min-h-0" aria-labelledby="themes-heading">
        <h2 id="themes-heading" class="shrink-0 text-lg font-extrabold short:text-base land:text-base">Témata</h2>
        <ul class="grid grid-cols-2 gap-2 short:gap-1.5 land:min-h-0 land:flex-1 land:grid-rows-3">
          <li v-for="theme in themes" :key="theme.mode" class="min-h-0 min-w-0">
            <button
              type="button"
              class="flex h-14 w-full min-w-0 items-stretch overflow-hidden rounded-2xl bg-abyss text-left transition active:scale-[.98] hover:bg-[#071a20] short:h-12 land:h-full md:h-auto md:min-h-16"
              @click="openTheme(theme.mode)"
            >
              <span class="grid w-14 shrink-0 place-items-center bg-sea text-deep short:w-12 land:w-12">
                <QuizIcon :mode="theme.mode" icon-class="h-9 w-8 short:h-8 short:w-7 land:h-8 land:w-7" />
              </span>
              <span class="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-2.5 py-2">
                <span class="text-base font-bold leading-tight short:text-sm land:text-sm md:text-lg">{{ theme.title }}</span>
                <span class="hidden truncate text-sm text-sea md:block">{{ theme.text }}</span>
              </span>
            </button>
          </li>
        </ul>
        <button
          type="button"
          class="flex h-14 w-full shrink-0 items-stretch overflow-hidden rounded-2xl bg-abyss text-left transition active:scale-[.98] hover:bg-[#071a20] short:h-12 land:h-12 md:h-auto md:min-h-16"
          @click="openTheme('mix')"
        >
          <span class="grid w-14 shrink-0 place-items-center bg-sea text-deep short:w-12 land:w-12">
            <QuizIcon mode="mix" icon-class="h-8 w-8 short:h-7 short:w-7 land:h-8 land:w-7" />
          </span>
          <span class="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-2.5 py-2">
            <span class="text-base font-bold leading-tight short:text-sm land:text-sm md:text-lg">Mix otázek</span>
            <span class="hidden truncate text-sm text-sea md:block">Vlajky, města, mapy, měny i sousedé</span>
          </span>
        </button>
      </section>

      <section class="mt-4 shrink-0 short:mt-2 land:mt-0 land:flex land:min-h-0 land:flex-col md:mt-2" aria-labelledby="collections-heading">
        <h2 id="collections-heading" class="mb-2 text-lg font-extrabold short:mb-1.5 short:text-base land:mb-2 land:text-base">
          Nasbírané kolekce
        </h2>
        <div class="grid grid-cols-2 gap-2">
        <button
          v-for="item in collections"
          :key="item.id"
          type="button"
          class="flex min-h-14 min-w-0 items-center gap-2 rounded-2xl px-2.5 py-2 text-deep transition active:scale-[.98] short:min-h-12 short:py-1.5 land:min-h-10 land:gap-1.5 land:py-1 land:px-2 md:min-h-14 md:gap-2.5 md:px-3 md:py-2"
          :class="item.done === item.needed ? 'bg-[#3dbe74]' : 'bg-sun'"
          :aria-label="item.done === item.needed ? `${item.title}, ${item.done} z ${item.needed}, kompletní` : `${item.title}, ${item.done} z ${item.needed}`"
          @click="$emit('collection', item.id)"
        >
          <span class="grid shrink-0 place-items-center">
            <svg v-if="item.id === 'countries'" viewBox="0 0 48 48" class="h-6 w-6 shrink-0 md:h-7 md:w-7 land:h-6 land:w-6" fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 34.5 16 30l8 4.5 8-4.5 10 4.5" />
              <path d="M6 34.5V39l10-4.5 8 4.5 8-4.5 10 4.5V39" />
              <path fill="#e4572e" d="M24 28.5c-6.2-7.2-9-11.2-9-15.2a9 9 0 0 1 18 0c0 4-2.8 8-9 15.2z" />
              <circle cx="24" cy="13.2" r="3.1" fill="#fffdf7" stroke="none" />
            </svg>
            <svg v-else-if="item.id === 'flag'" viewBox="0 0 48 48" class="h-6 w-6 shrink-0 md:h-7 md:w-7 land:h-6 land:w-6" aria-hidden="true">
              <path fill="#fffdf7" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="#e4572e" d="M12 19.6c5.5-3.2 11.5.8 17.5-.8C34 17.6 38 16 42 17.4v8c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
              <path fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2" />
              <path fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" d="M12 7.5v33" />
            </svg>
            <svg v-else-if="item.id === 'capital'" viewBox="0 0 48 48" class="h-6 w-6 shrink-0 md:h-7 md:w-7 land:h-6 land:w-6" fill="none" stroke="#12363f" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path fill="#e4572e" d="M24 5 45 15.5H3z" />
              <path d="M6.5 15.5v2a2 2 0 0 0 2 2h31a2 2 0 0 0 2-2v-2M11 19.5V35M17.5 19.5V35M24 19.5V35M30.5 19.5V35M37 19.5V35M6.5 38.5V37a2 2 0 0 1 2-2h31a2 2 0 0 1 2 2v1.5" />
              <rect x="3" y="38.5" width="42" height="5" rx="1.5" />
            </svg>
            <CurrencyIcon v-else-if="item.id === 'currency'" icon-class="h-6 w-5 shrink-0 md:h-7 md:w-6 land:h-6 land:w-5" />
            <svg v-else-if="item.id === 'neighbors'" viewBox="0 0 24 24" class="h-6 w-6 shrink-0 md:h-7 md:w-7 land:h-6 land:w-6" aria-hidden="true">
              <path fill="#e4572e" d="M13.65 5.65h7.7v5.7h-5.7v-2h-2z" />
              <path fill="#12363f" stroke="#12363f" stroke-width="0.55" stroke-linejoin="round" d="M22 12V5H10V2H2v10.748c.465.152.754.909 1.582 1.252 1.53.635 2.904-1.013 3.351-1.333.805-.577 1.272 2.283 2.067 2.226 1.807-.128 2.236.182 2.293.77a2.26 2.26 0 0 0 1.803 2.133 2.289 2.289 0 0 1 1.676.98c.384.496 2.562.114 2.873 1.683a2 2 0 0 0 1.684 1.513 4.97 4.97 0 0 0 1.665-.096c.014-.014 0-7.876 0-7.876H19v-2zm-15.648-.146c-.097.069-.23.184-.39.328a3.07 3.07 0 0 1-1.665.962.849.849 0 0 1-.332-.068 1.936 1.936 0 0 1-.652-.535A5.462 5.462 0 0 0 3 12.22V3h6v3h4v3H7v2.614a1.365 1.365 0 0 0-.648.24zM20 15v5.998l-.178.002a2.668 2.668 0 0 1-.31-.011 1.025 1.025 0 0 1-.887-.725c-.334-1.687-1.92-1.99-2.774-2.154a7.544 7.544 0 0 1-.378-.078 3.282 3.282 0 0 0-2.188-1.218 1.23 1.23 0 0 1-.997-1.247c-.166-1.702-1.968-1.702-2.56-1.702a10 10 0 0 0-.479.012c-.103-.168-.23-.427-.316-.601A4.028 4.028 0 0 0 8 11.896V10h7v5zm-2-4v3h-2V9h-2V6h7v5z" />
            </svg>
            <svg v-else viewBox="0 0 48 48" class="h-6 w-6 shrink-0 md:h-7 md:w-7 land:h-6 land:w-6" fill="none" stroke="#12363f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="24" cy="24" r="16" />
              <path d="M8.5 24h31M24 8.5c4.2 4.4 6.4 9.6 6.4 15.5S28.2 35.1 24 39.5C19.8 35.1 17.6 29.9 17.6 24S19.8 12.9 24 8.5" />
              <path fill="#e4572e" stroke="none" d="M18.2 16.2c2.4-1.1 4.2.2 5.4 1.8 1.4-2.2 3.8-2.6 5.6-1.2 1.2 2.4-.2 4.2-1.8 5.2-2.2.6-4.4-.4-5.8-1.8-1.6.8-3.2.2-3.4-1.6.2-1.2.8-1.8 0-2.4z" />
            </svg>
          </span>
          <span class="min-w-0 flex-1 text-left">
            <span class="block truncate text-[13px] font-extrabold leading-tight land:text-xs md:text-sm">{{ item.title }}</span>
            <span v-if="item.done !== item.needed" class="flex items-baseline gap-px tabular-nums leading-tight">
              <span class="text-[13px] font-extrabold land:text-xs md:text-sm">{{ item.done }}</span>
              <span class="text-[11px] font-bold land:text-[10px] md:text-xs">/{{ item.needed }}</span>
            </span>
          </span>
          <span
            v-if="item.done === item.needed"
            class="grid size-5 shrink-0 place-items-center rounded-full bg-deep text-[#3dbe74] land:size-4 md:size-6"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" class="size-3 land:size-2.5 md:size-3.5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="m5 13 5 5L20 7" />
            </svg>
          </span>
          <svg viewBox="0 0 24 24" class="size-4 shrink-0 text-deep/80 land:size-3.5 md:size-5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
        </div>
      </section>
    </div>

    <div
      v-if="showStats"
      class="fixed inset-0 z-40 grid place-items-end bg-abyss/70 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-8 sm:place-items-center"
      @click.self="closeStats"
    >
      <section class="w-full max-w-sm rounded-3xl bg-deep-2 px-4 py-4 text-paper" role="dialog" aria-modal="true" aria-labelledby="match-stats-title">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 id="match-stats-title" class="text-xl font-extrabold">Tvoje úspěšnost</h2>
            <p class="mt-1 text-sea">Vyhrané duely: {{ game.matches?.wins ?? 0 }} z {{ game.matches?.played ?? 0 }}.</p>
          </div>
          <button type="button" class="grid size-10 shrink-0 place-items-center rounded-full hover:bg-deep" aria-label="Zavřít" @click="closeStats">
            <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <dl class="mt-4 grid grid-cols-2 gap-2">
          <div class="rounded-2xl bg-abyss px-3 py-2">
            <dt class="text-sm text-sea">Výhry</dt>
            <dd class="text-2xl font-extrabold tabular-nums">{{ game.matches?.wins ?? 0 }}</dd>
          </div>
          <div class="rounded-2xl bg-abyss px-3 py-2">
            <dt class="text-sm text-sea">Počet duelů</dt>
            <dd class="text-2xl font-extrabold tabular-nums">{{ game.matches?.played ?? 0 }}</dd>
          </div>
          <div class="rounded-2xl bg-abyss px-3 py-2">
            <dt class="text-sm text-sea">Remízy</dt>
            <dd class="text-2xl font-extrabold tabular-nums">{{ game.matches?.ties ?? 0 }}</dd>
          </div>
          <div class="rounded-2xl bg-abyss px-3 py-2">
            <dt class="text-sm text-sea">Úspěšnost</dt>
            <dd class="text-2xl font-extrabold tabular-nums">{{ rate }} %</dd>
          </div>
        </dl>
      </section>
    </div>

    <div
      v-if="showName"
      class="fixed inset-0 z-40 grid place-items-end bg-abyss/70 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-8 sm:place-items-center"
      @click.self="closeName"
    >
      <section class="w-full max-w-sm rounded-3xl bg-deep-2 px-4 py-4 text-paper" role="dialog" aria-modal="true" aria-labelledby="rename-title">
        <div class="flex items-start justify-between gap-3">
          <h2 id="rename-title" class="text-xl font-extrabold">Změnit přezdívku</h2>
          <button type="button" class="grid size-10 shrink-0 place-items-center rounded-full hover:bg-deep" aria-label="Zavřít" @click="closeName">
            <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <form class="mt-4 flex flex-col gap-3" @submit.prevent="saveName">
          <input
            ref="nameInput"
            v-model="draftName"
            type="text"
            name="name"
            autocomplete="nickname"
            aria-label="Přezdívka"
            :maxlength="MAX_NAME"
            class="h-14 rounded-2xl bg-paper px-4 text-lg font-bold text-deep outline-none"
            placeholder="Přezdívka"
          />
          <button
            type="submit"
            class="h-14 rounded-2xl bg-sun text-lg font-extrabold text-deep transition enabled:active:scale-[.98] disabled:bg-sun/55 disabled:text-deep/70"
            :disabled="!canSaveName"
          >
            Uložit
          </button>
        </form>
      </section>
    </div>
  </main>
</template>
