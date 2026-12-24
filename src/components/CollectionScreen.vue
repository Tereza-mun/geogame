<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { countriesForTheme, isCollected, isKnown, skillsFor, type CollectionTheme } from '../game/collection'
import type { Country, QuestionType } from '../game/types'
import { useGameStore } from '../stores/game'

const props = defineProps<{ theme: CollectionTheme }>()
defineEmits<{ home: [] }>()
const game = useGameStore()
const heading = useTemplateRef('heading')
const sheetHeading = useTemplateRef('sheetHeading')

const THEME: Record<CollectionTheme, { title: string; complete: string; hint: string }> = {
  countries: {
    title: 'Sbírka zemí',
    complete: 'Máš ve sbírce všechny země.',
    hint: 'Zemi získáš do sbírky, až ji správně poznáš na mapě.',
  },
  flag: {
    title: 'Sbírka vlajek',
    complete: 'Máš ve sbírce všechny vlajky.',
    hint: 'Vlajku získáš do sbírky, až ji jednou správně poznáš.',
  },
  capital: {
    title: 'Sbírka hlavních měst',
    complete: 'Máš ve sbírce všechna hlavní města.',
    hint: 'Hlavní město získáš do sbírky, až ho jednou správně poznáš.',
  },
}

const countries = computed(() =>
  [...countriesForTheme(game.countries, props.theme)].sort((a, b) => a.name.localeCompare(b.name, 'cs')),
)
const totals = computed(() => {
  if (props.theme === 'countries') return { done: game.collected, needed: game.countries.length }
  return props.theme === 'flag' ? game.flags : game.capitals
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
}

function knownInTheme(country: Country) {
  if (props.theme === 'countries') return isCollected(game.collection, country)
  return isKnown(game.collection, country.code, props.theme)
}

function colorClip(country: Country) {
  return knownInTheme(country) ? 'inset(0)' : 'inset(0 100% 0 0)'
}

function cardLabel(country: Country) {
  return `${country.name}, ${knownInTheme(country) ? 'poznáno' : 'ještě neuhodnuto'}`
}

function skillsOf(country: Country) {
  return skillsFor(country).map((skill) => ({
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
  history.pushState({ collection: true, theme: props.theme, country: country.code }, '')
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
        <h1 ref="heading" tabindex="-1" class="text-2xl font-extrabold">{{ THEME[theme].title }}</h1>
        <p class="text-sea">{{ totals.done }} ze {{ totals.needed }}</p>
        <div
          class="mt-1.5 h-2 overflow-hidden rounded-full bg-deep-2"
          role="progressbar"
          :aria-label="THEME[theme].title"
          aria-valuemin="0"
          :aria-valuemax="totals.needed"
          :aria-valuenow="totals.done"
        >
          <div class="h-full origin-left rounded-full bg-sun transition-transform" :style="{ transform: `scaleX(${share})` }" />
        </div>
      </div>
    </header>

    <p class="text-sea">{{ complete ? THEME[theme].complete : THEME[theme].hint }}</p>

    <ul class="grid grid-cols-3 gap-2 sm:grid-cols-4">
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
          <span v-if="theme === 'capital' && knownInTheme(c)" class="block truncate text-xs text-sea">{{ c.capital }}</span>
          <svg
            v-if="knownInTheme(c)"
            viewBox="0 0 24 24"
            class="mx-auto mt-1 size-5 text-[#3dbe74]"
            fill="none"
            stroke="currentColor"
            stroke-width="2.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m5 13 5 5L20 7" />
          </svg>
          <svg
            v-else
            viewBox="0 0 24 24"
            class="mx-auto mt-1 size-5 text-sea/45"
            fill="none"
            stroke="currentColor"
            stroke-width="2.25"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="8" />
          </svg>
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
          class="w-full max-w-xl rounded-t-3xl bg-abyss px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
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
              <p v-else class="text-sea">{{ knownInTheme(selected) ? 'Poznáno' : 'Ještě neuhodnuto' }}</p>
            </div>
            <button type="button" class="-mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Zavřít" @click="closeCountry">
              <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <ul v-if="theme === 'countries'" class="mt-4 grid gap-2">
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
            <span class="font-bold">{{ theme === 'flag' ? 'Vlajka' : 'Hlavní město' }}</span>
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
