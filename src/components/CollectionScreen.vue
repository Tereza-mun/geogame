<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { continentProgress, continentSkillsFor, continentTopicProgress, countriesForTheme, isContinentCollected, isContinentCountryKnown, isKnown, neededNow, skillCount, type CollectionTheme } from '../game/collection'
import { CONTINENTS, continentName, countriesOn } from '../game/continents'
import type { Continent, Country, QuestionType } from '../game/types'
import { useGameStore } from '../stores/game'

const props = defineProps<{ theme: CollectionTheme; continent: Continent | null }>()
defineEmits<{ home: []; pick: [continent: Continent] }>()
const game = useGameStore()
const heading = useTemplateRef('heading')
const sheetHeading = useTemplateRef('sheetHeading')

function timesWord(count: number) {
  if (count === 2) return 'dvakrát'
  if (count === 3) return 'třikrát'
  return 'jednou'
}

const THEME = computed(() => {
  const times = timesWord(game.needed)
  return {
    countries: {
      title: 'Kolekce zemí',
      complete: 'Máš v kolekci všechny země.',
      hint: `Zemi získáš do kolekce, až ji ${times} správně poznáš na mapě.`,
    },
    flag: {
      title: 'Kolekce vlajek',
      complete: 'Máš v kolekci všechny vlajky.',
      hint: `Vlajku získáš do kolekce, až ji ${times} správně poznáš.`,
    },
    capital: {
      title: 'Kolekce hlavních měst',
      complete: 'Máš v kolekci všechna hlavní města.',
      hint: `Hlavní město získáš do kolekce, až ho ${times} správně poznáš.`,
    },
    currency: {
      title: 'Kolekce měn',
      complete: 'Máš v kolekci všechny měny.',
      hint: `Měnu získáš do kolekce, až ji ${times} správně poznáš.`,
    },
    continent: {
      title: 'Kolekce kontinentů',
      complete: 'Máš v kolekci všechny kontinenty.',
      hint: 'Kontinent získáš do kolekce, až poznáš jeho vlajky, státy, hlavní města, měny a sousedy.',
    },
    neighbors: {
      title: 'Kolekce sousedů',
      complete: 'Máš v kolekci sousedy všech zemí.',
      hint: `Zemi získáš do kolekce, až ${times} správně určíš její sousedy.`,
    },
  } satisfies Record<CollectionTheme, { title: string; complete: string; hint: string }>
})

const countries = computed(() => {
  const pool = countriesForTheme(game.countries, props.theme)
  const local = props.theme === 'continent' && props.continent ? countriesOn(pool, props.continent) : pool
  return [...local].sort((a, b) => a.name.localeCompare(b.name, 'cs'))
})
const continentList = computed(() => props.theme === 'continent' && !props.continent)
const totals = computed(() => {
  if (props.theme === 'countries') return game.maps
  if (props.theme === 'continent' && !props.continent) return game.continents
  if (props.theme === 'continent' && props.continent) return continentProgress(game.collection, game.countries, props.continent)
  if (props.theme === 'flag') return game.flags
  if (props.theme === 'capital') return game.capitals
  if (props.theme === 'neighbors') return game.neighbors
  return game.currencies
})
const continentGroups = computed(() =>
  CONTINENTS.map((continent) => {
    const progress = continentProgress(game.collection, game.countries, continent.id)
    return {
      ...continent,
      done: progress.done,
      needed: progress.needed,
      complete: isContinentCollected(game.collection, game.countries, continent.id),
    }
  }),
)
const title = computed(() => (props.theme === 'continent' && props.continent ? continentName(props.continent) : THEME.value[props.theme].title))
const hint = computed(() => {
  if (props.theme === 'continent' && props.continent) {
    return complete.value ? 'Máš v kolekci celý kontinent.' : THEME.value.continent.hint
  }
  return complete.value ? THEME.value[props.theme].complete : THEME.value[props.theme].hint
})
const complete = computed(() => totals.value.needed > 0 && totals.value.done === totals.value.needed)
const share = computed(() => (totals.value.needed ? totals.value.done / totals.value.needed : 0))
const selected = ref<Country | null>(null)
const showTop = ref(false)
let opener: HTMLElement | null = null

const TOP_AFTER = 280

const SKILL_LABEL: Record<QuestionType, string> = {
  flag: 'Vlajka',
  capital: 'Hlavní město',
  map: 'Mapa',
  currency: 'Měna',
  neighbors: 'Sousedé',
}

function knownInTheme(country: Country) {
  if (props.theme === 'continent') return isContinentCountryKnown(game.collection, country)
  if (props.theme === 'countries') return isKnown(game.collection, country.code, 'map')
  return isKnown(game.collection, country.code, props.theme)
}

function neighborNames(country: Country) {
  return country.neighbors
    .map((code) => game.countries.find((item) => item.code === code)?.name)
    .filter((name): name is string => Boolean(name))
    .sort((a, b) => a.localeCompare(b, 'cs'))
}

function sheetLabel(theme: CollectionTheme) {
  if (theme === 'flag') return 'Vlajka'
  if (theme === 'currency') return 'Měna'
  if (theme === 'countries') return 'Mapa'
  if (theme === 'neighbors') return 'Sousedé'
  return 'Hlavní město'
}

function colorClip(country: Country) {
  return knownInTheme(country) ? 'inset(0)' : 'inset(0 100% 0 0)'
}

function themeSkill() {
  if (props.theme === 'countries') return 'map' as const
  if (props.theme === 'continent') return null
  return props.theme
}

function partialCount(country: Country) {
  const skill = themeSkill()
  if (!skill || neededNow() === 1) return 0
  return skillCount(game.collection, country.code, skill)
}

function cardLabel(country: Country) {
  if (props.theme === 'continent' && !knownInTheme(country)) {
    const progress = continentTopicProgress(game.collection, country)
    return `${country.name}, ${progress.done} ze ${progress.needed}`
  }
  if (!knownInTheme(country) && partialCount(country) > 0) {
    return `${country.name}, ${partialCount(country)} ze ${neededNow()}`
  }
  return `${country.name}, ${knownInTheme(country) ? 'poznáno' : 'ještě neuhodnuto'}`
}

function skillsOf(country: Country) {
  return continentSkillsFor(country).map((skill) => ({
    skill,
    label: SKILL_LABEL[skill],
    known: isKnown(game.collection, country.code, skill),
  }))
}

function countryFromHistory() {
  const code = typeof history.state?.country === 'string' ? history.state.country : null
  return code ? (countries.value.find((country) => country.code === code) ?? null) : null
}

function openCountry(country: Country, event: MouseEvent) {
  opener = event.currentTarget as HTMLElement
  history.pushState({ collection: true, theme: props.theme, continent: props.continent, country: country.code }, '')
  selected.value = country
}

function closeCountry() {
  if (history.state?.country) history.back()
  else selected.value = null
}

function onPop() {
  selected.value = countryFromHistory()
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && selected.value) {
    event.preventDefault()
    closeCountry()
  }
}

function onScroll() {
  showTop.value = window.scrollY > TOP_AFTER
}

function scrollToTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

onMounted(() => {
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
  window.addEventListener('popstate', onPop)
  window.addEventListener('keydown', onKey)
  window.addEventListener('scroll', onScroll, { passive: true })
})

watch(
  () => [props.theme, props.continent] as const,
  async () => {
    selected.value = null
    showTop.value = false
    window.scrollTo(0, 0)
    await nextTick()
    heading.value?.focus({ preventScroll: true })
  },
)
onBeforeUnmount(() => {
  document.documentElement.style.overflow = ''
  window.removeEventListener('popstate', onPop)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('scroll', onScroll)
})

watch(selected, async (country) => {
  document.documentElement.style.overflow = country ? 'hidden' : ''
  await nextTick()
  if (country) sheetHeading.value?.focus({ preventScroll: true })
  else opener?.focus({ preventScroll: true })
})
</script>

<template>
  <main class="screen gap-4 pb-20">
    <header class="flex items-center gap-3">
      <button type="button" class="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Zpět" @click="$emit('home')">
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <div class="min-w-0 flex-1">
        <h1 ref="heading" tabindex="-1" class="flex items-center gap-2 text-2xl font-extrabold">
          <span class="min-w-0">{{ title }}</span>
          <span
            v-if="complete"
            class="grid size-6 shrink-0 place-items-center rounded-full bg-[#3dbe74] text-deep"
            role="img"
            aria-label="Kompletní"
          >
            <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m5 13 5 5L20 7" />
            </svg>
          </span>
        </h1>
        <template v-if="!complete">
          <p class="text-sea">{{ totals.done }} ze {{ totals.needed }}</p>
          <div
            class="mt-1.5 h-2 overflow-hidden rounded-full bg-deep-2"
            role="progressbar"
            :aria-label="title"
            aria-valuemin="0"
            :aria-valuemax="totals.needed"
            :aria-valuenow="totals.done"
          >
            <div class="h-full origin-left rounded-full bg-sun transition-transform" :style="{ transform: `scaleX(${share})` }" />
          </div>
        </template>
      </div>
    </header>

    <p class="text-sea">{{ hint }}</p>

    <ul v-if="continentList" class="grid gap-3">
      <li v-for="group in continentGroups" :key="group.id">
        <button
          type="button"
          class="w-full rounded-2xl bg-abyss px-4 py-3.5 text-left transition active:scale-[.98] hover:bg-[#071a20]"
          :aria-label="`${group.name}, ${group.done} z ${group.needed}`"
          @click="$emit('pick', group.id)"
        >
          <span class="flex items-baseline justify-between gap-3">
            <span class="flex min-w-0 items-center gap-2 text-lg font-extrabold">
              {{ group.name }}
              <svg
                v-if="group.complete"
                viewBox="0 0 24 24"
                class="size-5 shrink-0 text-[#3dbe74]"
                fill="none"
                stroke="currentColor"
                stroke-width="2.75"
                stroke-linecap="round"
                stroke-linejoin="round"
                role="img"
                aria-label="Kontinent je v kolekci"
              >
                <path d="m5 13 5 5L20 7" />
              </svg>
            </span>
            <span class="shrink-0 text-sm font-bold tabular-nums text-sea">{{ group.done }}/{{ group.needed }}</span>
          </span>
          <span
            class="mt-2 block h-2 overflow-hidden rounded-full bg-deep-2"
            role="progressbar"
            :aria-label="group.name"
            aria-valuemin="0"
            :aria-valuemax="group.needed"
            :aria-valuenow="group.done"
          >
            <span class="block h-full origin-left rounded-full bg-sun" :style="{ transform: `scaleX(${group.needed ? group.done / group.needed : 0})` }" />
          </span>
        </button>
      </li>
    </ul>

    <ul v-else class="grid grid-cols-3 gap-2 sm:grid-cols-4">
      <li v-for="c in countries" :key="c.code">
        <button
          type="button"
          class="w-full rounded-xl bg-abyss p-2 text-center"
          :class="knownInTheme(c) ? '' : 'opacity-70'"
          :aria-label="cardLabel(c)"
          @click="openCountry(c, $event)"
        >
          <span class="relative mx-auto block h-12 w-16 overflow-hidden rounded">
            <img :src="`/flags/${c.flag}`" alt="" width="64" height="48" loading="lazy" class="h-full w-full object-cover grayscale" />
            <img
              :src="`/flags/${c.flag}`"
              alt=""
              width="64"
              height="48"
              loading="lazy"
              class="absolute inset-0 h-full w-full object-cover"
              :style="{ clipPath: colorClip(c) }"
            />
          </span>
          <span class="mt-1 block truncate text-sm font-bold" :title="c.name">{{ c.name }}</span>
          <span class="mt-1 flex h-5 items-center justify-center gap-1">
            <svg
              v-if="knownInTheme(c)"
              viewBox="0 0 24 24"
              class="size-5 shrink-0 text-[#3dbe74]"
              fill="none"
              stroke="currentColor"
              stroke-width="2.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m5 13 5 5L20 7" />
            </svg>
            <span
              v-else-if="theme === 'continent'"
              class="text-xs font-bold tabular-nums text-sea"
            >{{ continentTopicProgress(game.collection, c).done }}/{{ continentTopicProgress(game.collection, c).needed }}</span>
            <span
              v-else-if="partialCount(c) > 0"
              class="text-xs font-bold tabular-nums text-sea"
            >{{ partialCount(c) }}/{{ game.needed }}</span>
            <svg
              v-else
              viewBox="0 0 24 24"
              class="size-5 shrink-0 text-sea/45"
              fill="none"
              stroke="currentColor"
              stroke-width="2.25"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8" />
            </svg>
            <span
              v-if="theme === 'capital' && knownInTheme(c)"
              class="min-w-0 truncate text-xs text-sea"
              :title="c.capital ?? undefined"
            >{{ c.capital }}</span>
            <span
              v-else-if="theme === 'currency' && knownInTheme(c)"
              class="min-w-0 truncate text-xs text-sea"
              :title="c.currency"
            >{{ c.currency }}</span>
          </span>
        </button>
      </li>
    </ul>
  </main>

  <button
    v-if="showTop && !selected"
    type="button"
    class="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-12 place-items-center rounded-full bg-sun text-deep shadow-lg transition active:scale-[.98]"
    aria-label="Nahoru"
    @click="scrollToTop"
  >
    <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
  </button>

  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="selected" class="fixed inset-0 z-50 flex items-end justify-center bg-black/55" @click.self="closeCountry">
        <section
          class="max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-abyss px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="country-detail-title"
        >
          <div class="mx-auto mb-3 h-1.5 w-10 rounded-full bg-deep-2" aria-hidden="true" />
          <div class="flex items-start gap-3">
            <span class="relative block h-14 w-[4.75rem] shrink-0 overflow-hidden rounded">
              <img :src="`/flags/${selected.flag}`" alt="" width="76" height="56" class="h-full w-full object-cover grayscale" />
              <img
                :src="`/flags/${selected.flag}`"
                alt=""
                width="76"
                height="56"
                class="absolute inset-0 h-full w-full object-cover"
                :style="{ clipPath: colorClip(selected) }"
              />
            </span>
            <div class="min-w-0 flex-1">
              <h2 id="country-detail-title" ref="sheetHeading" tabindex="-1" class="text-2xl font-extrabold leading-tight">{{ selected.name }}</h2>
              <p v-if="theme === 'capital' && knownInTheme(selected)" class="text-sea">{{ selected.capital }}</p>
              <p v-else-if="theme === 'currency' && knownInTheme(selected)" class="text-sea">{{ selected.currency }}</p>
              <p v-else-if="theme === 'neighbors' && knownInTheme(selected)" class="text-sea">{{ neighborNames(selected).join(', ') }}</p>
              <p v-else class="text-sea">{{ knownInTheme(selected) ? 'Poznáno' : 'Ještě neuhodnuto' }}</p>
            </div>
            <button type="button" class="-mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Zavřít" @click="closeCountry">
              <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <ul v-if="theme === 'continent'" class="mt-4 grid gap-2">
            <li
              v-for="item in skillsOf(selected)"
              :key="item.skill"
              class="flex items-center justify-between gap-3 rounded-xl px-3 py-3"
              :class="item.known ? 'bg-good/25' : 'bg-deep-2'"
            >
              <span class="font-bold">{{ item.label }}</span>
              <svg
                v-if="item.known"
                viewBox="0 0 24 24"
                class="size-7 shrink-0 text-[#3dbe74]"
                fill="none"
                stroke="currentColor"
                stroke-width="2.75"
                stroke-linecap="round"
                stroke-linejoin="round"
                role="img"
                aria-label="Poznáno"
              >
                <path d="m5 13 5 5L20 7" />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
                class="size-7 shrink-0 text-sea/45"
                fill="none"
                stroke="currentColor"
                stroke-width="2.25"
                role="img"
                aria-label="Ještě neuhodnuto"
              >
                <circle cx="12" cy="12" r="8" />
              </svg>
            </li>
          </ul>
          <div
            v-else
            class="mt-4 flex items-center justify-between gap-3 rounded-xl px-3 py-3"
            :class="knownInTheme(selected) ? 'bg-good/25' : 'bg-deep-2'"
          >
            <span class="font-bold">{{ sheetLabel(theme) }}</span>
            <svg
              v-if="knownInTheme(selected)"
              viewBox="0 0 24 24"
              class="size-7 shrink-0 text-[#3dbe74]"
              fill="none"
              stroke="currentColor"
              stroke-width="2.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              role="img"
              aria-label="Poznáno"
            >
              <path d="m5 13 5 5L20 7" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              class="size-7 shrink-0 text-sea/45"
              fill="none"
              stroke="currentColor"
              stroke-width="2.25"
              role="img"
              aria-label="Ještě neuhodnuto"
            >
              <circle cx="12" cy="12" r="8" />
            </svg>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.2s ease;
}
.sheet-enter-active section,
.sheet-leave-active section {
  transition: transform 0.2s ease;
}
.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}
.sheet-enter-from section,
.sheet-leave-to section {
  transform: translateY(100%);
}
</style>
