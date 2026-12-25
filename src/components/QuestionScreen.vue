<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { correctAnswerText, isCorrectAnswer } from '../game/questions'
import type { QuestionType } from '../game/types'
import { isAvatarId } from '../lib/profile'
import { preloadImage } from '../lib/preload'
import { useGameStore } from '../stores/game'
import AvatarIcon from './AvatarIcon.vue'
import MapZoom from './MapZoom.vue'

defineEmits<{ quit: [] }>()
const game = useGameStore()
const heading = useTemplateRef('heading')
const nextButton = useTemplateRef('nextButton')

const question = computed(() => game.question)
const duo = computed(() => game.duo)
const total = computed(() => (duo.value ? game.playerTurn.total : game.session?.questions.length ?? 0))
const number = computed(() => (duo.value ? game.playerTurn.number : (game.session?.current ?? 0) + 1))
const playerAvatar = computed(() => (isAvatarId(game.currentPlayer?.avatar) ? game.currentPlayer.avatar : null))
const revealed = computed(() => game.session?.phase === 'reveal')
const isCorrect = computed(() => question.value !== null && game.answer !== null && isCorrectAnswer(question.value, game.answer))
const picked = ref(0)
const neighbors = computed(() => question.value?.type === 'neighbors')
const neighborMap = computed(() => `/neighbors/${question.value?.countryCode ?? ''}.svg`)
const blindNeighborMap = computed(() => `/neighbors/blind/${question.value?.countryCode ?? ''}.svg`)
const neighborSlot = useTemplateRef('neighborSlot')
const neighborAnswers = useTemplateRef('neighborAnswers')
const neighborFrame = ref({ width: '100%', height: 'auto' })
let neighborObserver: ResizeObserver | undefined

function fitNeighborMap() {
  const el = neighborSlot.value
  if (!el) return
  const maxW = el.clientWidth
  if (!maxW) return
  const main = el.closest('main')
  const top = el.getBoundingClientRect().top
  const padBottom = main ? Number.parseFloat(getComputedStyle(main).paddingBottom) : 16
  const land = window.matchMedia('(orientation: landscape) and (max-height: 520px)').matches
  const reserved = land ? padBottom : (neighborAnswers.value?.offsetHeight ?? 0) + padBottom + 8
  const maxH = Math.max(96, window.innerHeight - top - reserved)
  const width = maxW
  const height = Math.min(maxH, (width * 540) / 720)
  neighborFrame.value = { width: `${width}px`, height: `${height}px` }
}

const PROMPTS: Record<QuestionType, string> = {
  flag: 'Které zemi patří tato vlajka?',
  map: 'Která země je na mapě vyznačená?',
  capital: 'Jaké je hlavní město této země:',
  currency: 'Jaká je měna této země:',
  neighbors: 'Urči sousedy:',
}
const IMAGE_ALT: Record<QuestionType, string> = {
  flag: 'Vlajka hádané země',
  map: 'Mapa s vyznačenou hádanou zemí',
  capital: '',
  currency: '',
  neighbors: '',
}
const named = computed(() => question.value?.type === 'capital' || question.value?.type === 'currency')

function optionState(index: number) {
  if (!revealed.value) return neighbors.value && (picked.value & (1 << index)) !== 0 ? 'picked' : 'idle'
  if (!question.value) return 'idle'
  if (neighbors.value) {
    const correct = ((question.value.correctMask ?? 0) & (1 << index)) !== 0
    const chosen = ((game.answer ?? 0) & (1 << index)) !== 0
    if (correct) return 'correct'
    return chosen ? 'wrong' : 'dimmed'
  }
  if (index === question.value.correctIndex) return 'correct'
  return index === game.answer ? 'wrong' : 'dimmed'
}
const OPTION_CLASS = {
  idle: 'bg-paper text-deep hover:bg-sea active:scale-[.98]',
  picked: 'bg-sun text-deep',
  correct: 'bg-good text-white',
  wrong: 'bg-bad text-white',
  dimmed: 'bg-deep-2 text-sea',
}

function chooseOption(index: number) {
  if (revealed.value) return
  if (neighbors.value) picked.value ^= 1 << index
  else game.choose(index)
}

function confirmNeighbors() {
  if (!neighbors.value || revealed.value) return
  game.choose(picked.value)
}

function onKey(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  const index = ['1', '2', '3', '4'].indexOf(event.key)
  if (index >= 0) chooseOption(index)
  if (neighbors.value && event.key === 'Enter') confirmNeighbors()
}
onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', fitNeighborMap)
  neighborObserver = new ResizeObserver(fitNeighborMap)
  if (neighborSlot.value) neighborObserver.observe(neighborSlot.value)
  fitNeighborMap()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', fitNeighborMap)
  neighborObserver?.disconnect()
})

watch(revealed, async (now) => {
  await nextTick()
  const target = now ? nextButton.value : heading.value
  target?.focus({ preventScroll: true })
})

watch(
  () => (question.value ? `${question.value.countryCode}:${question.value.type}` : ''),
  async () => {
    picked.value = 0
    if (question.value?.type !== 'neighbors') return
    preloadImage(blindNeighborMap.value)
    preloadImage(neighborMap.value)
    await nextTick()
    if (neighborSlot.value && neighborObserver) neighborObserver.observe(neighborSlot.value)
    fitNeighborMap()
  },
  { immediate: true },
)
</script>

<template>
  <main
    v-if="question"
    class="screen h-dvh gap-3 short:gap-2 land:h-dvh land:pt-[calc(0.5rem+16px)] land:pb-2 md:h-auto"
    :class="[
      neighbors && (duo
        ? 'land:grid land:max-w-5xl land:grid-cols-[minmax(0,1.15fr)_minmax(17rem,22rem)] land:grid-rows-[auto_auto_minmax(0,1fr)] land:gap-x-5 land:gap-y-2 land:overflow-hidden'
        : 'land:grid land:max-w-5xl land:grid-cols-[minmax(0,1.15fr)_minmax(17rem,22rem)] land:grid-rows-[auto_minmax(0,1fr)] land:gap-x-5 land:gap-y-2 land:overflow-hidden'),
      duo && 'gap-2 overflow-hidden',
      !neighbors && 'land:gap-2 land:overflow-hidden',
    ]"
  >
    <header class="flex shrink-0 items-center gap-3" :class="neighbors && 'land:col-span-2'">
      <button type="button" class="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Ukončit hru" @click="$emit('quit')">
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
      <div v-if="!duo" class="h-2.5 flex-1 overflow-hidden rounded-full bg-deep-2" role="progressbar" aria-label="Průběh hry" aria-valuemin="0" :aria-valuemax="total" :aria-valuenow="number">
        <div class="h-full origin-left rounded-full bg-sun transition-transform duration-300" :style="{ transform: `scaleX(${number / total})` }" />
      </div>
      <div v-else class="hidden h-2.5 flex-1 overflow-hidden rounded-full bg-deep-2 sm:block short:hidden land:hidden" role="progressbar" aria-label="Průběh hry" aria-valuemin="0" :aria-valuemax="total" :aria-valuenow="number">
        <div class="h-full origin-left rounded-full bg-sun transition-transform duration-300" :style="{ transform: `scaleX(${number / total})` }" />
      </div>
      <span class="ml-auto shrink-0 font-bold tabular-nums">{{ number }} / {{ total }}</span>
    </header>

    <p v-if="duo && game.currentPlayer" class="flex shrink-0 items-center gap-2" :class="neighbors && 'land:col-span-2'">
      <span class="hidden shrink-0 font-bold text-sea md:inline">Na řadě je:</span>
      <AvatarIcon v-if="playerAvatar" :avatar="playerAvatar" icon-class="size-8 shrink-0" />
      <span class="truncate text-lg font-extrabold">{{ game.currentPlayer.name }}</span>
    </p>

    <div
      class="flex flex-col"
      :class="neighbors ? 'gap-2' : named ? 'shrink-0 gap-2' : 'min-h-0 flex-1 gap-2 land:flex-1 land:gap-1 md:flex-none'"
    >
    <h2
      v-if="neighbors"
      ref="heading"
      tabindex="-1"
      class="flex w-full items-center justify-start gap-2 pt-1 leading-tight land:pt-0"
    >
      <span class="shrink-0 text-base font-bold md:text-2xl">{{ PROMPTS.neighbors }}</span>
      <span class="flex min-w-0 items-center gap-1.5">
        <img
          :src="question.image"
          alt=""
          width="640"
          height="480"
          class="h-6 w-auto shrink-0 rounded-sm"
        />
        <span
          class="font-extrabold"
          :class="question.countryName.length > 16 ? 'text-base md:text-2xl' : 'text-lg md:text-2xl'"
        >{{ question.countryName }}</span>
      </span>
    </h2>

    <h2
      v-else-if="named"
      ref="heading"
      tabindex="-1"
      class="pt-1 text-center text-3xl font-bold leading-tight text-balance short:text-2xl"
    >
      {{ PROMPTS[question.type] }}
      <span class="sr-only">{{ question.countryName }}</span>
    </h2>

    <div
      class="flex items-center justify-center"
      :class="neighbors ? 'w-full' : named ? 'shrink-0 py-1' : question.type === 'map' ? 'min-h-0 flex-1 land:min-h-0 md:h-[26rem] md:flex-none' : 'min-h-0 flex-1 land:min-h-0 md:flex-none'"
    >
      <MapZoom
        v-if="question.type === 'map'"
        :key="question.image"
        :src="question.image"
        :alt="IMAGE_ALT.map"
      />
      <div v-else-if="neighbors" ref="neighborSlot" class="flex w-full justify-center">
        <div class="overflow-hidden rounded-xl" :style="neighborFrame">
          <img
            :key="revealed ? neighborMap : blindNeighborMap"
            :src="revealed ? neighborMap : blindNeighborMap"
            :alt="revealed ? 'Mapa země a jejích sousedů' : 'Mapa země a okolních tvarů'"
            width="720"
            height="540"
            class="h-full w-full object-cover"
          />
        </div>
      </div>
      <img
        v-else
        :key="question.image"
        :src="question.image"
        :alt="IMAGE_ALT[question.type]"
        width="640"
        height="480"
        fetchpriority="high"
        class="aspect-4/3 rounded-xl"
        :class="named ? 'h-20 w-auto short:h-16 sm:h-24' : 'h-auto max-h-full w-auto max-w-full land:h-full land:w-auto md:max-h-44'"
      />
    </div>

    <p
      v-if="named"
      class="text-center font-extrabold leading-tight text-balance"
      :class="question.countryName.length > 18 ? 'text-xl short:text-lg' : 'text-2xl short:text-xl'"
    >{{ question.countryName }}</p>

    <h2
      v-if="!named && !neighbors"
      ref="heading"
      tabindex="-1"
      class="shrink-0 text-center text-xl font-bold leading-tight text-balance"
    >
      {{ PROMPTS[question.type] }}
    </h2>
    </div>

    <div ref="neighborAnswers" class="flex shrink-0 flex-col gap-2" :class="neighbors && 'mt-1 land:mt-0 land:self-center'">
    <ul class="grid gap-2 short:gap-1.5 sm:grid-cols-2 sm:gap-3" :class="[named && 'mt-2', neighbors ? 'land:grid-cols-1' : 'land:grid-cols-2']">
      <li v-for="(option, i) in question.options" :key="`${number}-${i}`">
        <button
          type="button"
          class="flex min-h-13 short:min-h-11 land:min-h-10 w-full items-center justify-between gap-2 rounded-xl px-4 py-2 text-left text-lg font-semibold leading-tight transition sm:min-h-16 land:py-1 land:text-base"
          :class="OPTION_CLASS[optionState(i)]"
          :aria-disabled="revealed"
          :aria-pressed="neighbors ? (revealed ? ((game.answer ?? 0) & (1 << i)) !== 0 : (picked & (1 << i)) !== 0) : undefined"
          @click="chooseOption(i)"
        >
          {{ option }}
          <svg v-if="optionState(i) === 'picked'" viewBox="0 0 24 24" class="size-6 shrink-0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Vybráno"><path d="m5 13 5 5L20 7" /></svg>
          <svg v-else-if="optionState(i) === 'correct'" viewBox="0 0 24 24" class="size-6 shrink-0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Správná odpověď"><path d="m5 13 5 5L20 7" /></svg>
          <svg v-else-if="optionState(i) === 'wrong'" viewBox="0 0 24 24" class="size-6 shrink-0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" role="img" aria-label="Tvoje odpověď, špatně"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </li>
    </ul>

    <!-- Space is always reserved so nothing jumps when the button appears. -->
    <div class="h-14 shrink-0 short:h-12 land:h-10">
      <button v-if="revealed" ref="nextButton" type="button" class="h-full w-full rounded-xl bg-sun text-lg font-bold text-deep transition active:scale-[.98]" @click="game.next()">
        {{ (game.session?.current ?? 0) + 1 === (game.session?.questions.length ?? 0) ? 'Zobrazit výsledek' : 'Další otázka' }}
      </button>
      <button v-else-if="neighbors" type="button" class="h-full w-full rounded-xl bg-sun text-lg font-bold text-deep transition active:scale-[.98]" @click="confirmNeighbors()">
        Potvrdit
      </button>
    </div>
    </div>
    <p class="sr-only" aria-live="polite">
      {{ revealed ? (isCorrect ? 'Správně!' : `Špatně. Správná odpověď: ${correctAnswerText(question)}`) : '' }}
    </p>
  </main>
</template>
