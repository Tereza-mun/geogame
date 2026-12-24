<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import type { QuestionType } from '../game/types'
import { useGameStore } from '../stores/game'
import MapZoom from './MapZoom.vue'

defineEmits<{ quit: [] }>()
const game = useGameStore()
const heading = useTemplateRef('heading')
const nextButton = useTemplateRef('nextButton')

const question = computed(() => game.question!)
const total = computed(() => game.session!.questions.length)
const number = computed(() => game.session!.current + 1)
const revealed = computed(() => game.session!.phase === 'reveal')
const isCorrect = computed(() => game.answer === question.value.correctIndex)

const PROMPTS: Record<QuestionType, string> = {
  flag: 'Které zemi patří tato vlajka?',
  map: 'Která země je na mapě vyznačená?',
  capital: 'Jaké je hlavní město této země:',
  currency: 'Jaká je měna této země:',
}
const IMAGE_ALT: Record<QuestionType, string> = {
  flag: 'Vlajka hádané země',
  map: 'Mapa s vyznačenou hádanou zemí',
  capital: '',
  currency: '',
}
const named = computed(() => question.value.type === 'capital' || question.value.type === 'currency')

function optionState(index: number) {
  if (!revealed.value) return 'idle'
  if (index === question.value.correctIndex) return 'correct'
  return index === game.answer ? 'wrong' : 'dimmed'
}
const OPTION_CLASS = {
  idle: 'bg-paper text-deep hover:bg-sea active:scale-[.98]',
  correct: 'bg-good text-white',
  wrong: 'bg-bad text-white',
  dimmed: 'bg-deep-2 text-sea',
}

function onKey(event: KeyboardEvent) {
  const index = ['1', '2', '3', '4'].indexOf(event.key)
  if (index >= 0 && !event.metaKey && !event.ctrlKey && !event.altKey) game.choose(index)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

watch(revealed, async (now) => {
  await nextTick()
  const target = now ? nextButton.value : heading.value
  target?.focus({ preventScroll: true })
})
</script>

<template>
  <main class="screen h-dvh gap-3 short:gap-2">
    <header class="flex items-center gap-3">
      <button type="button" class="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Ukončit hru" @click="$emit('quit')">
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
      <div class="h-2.5 flex-1 overflow-hidden rounded-full bg-deep-2" role="progressbar" aria-label="Průběh hry" aria-valuemin="0" :aria-valuemax="total" :aria-valuenow="number">
        <div class="h-full origin-left rounded-full bg-sun transition-transform duration-300" :style="{ transform: `scaleX(${number / total})` }" />
      </div>
      <span class="shrink-0 font-bold tabular-nums">{{ number }}/{{ total }}</span>
    </header>

    <h2
      v-if="named"
      ref="heading"
      tabindex="-1"
      class="pt-1 text-center text-3xl font-bold leading-tight text-balance short:text-2xl"
    >
      {{ PROMPTS[question.type] }}
      <span class="sr-only">{{ question.countryName }}</span>
    </h2>

    <div
      class="flex items-center justify-center"
      :class="named ? 'shrink-0 py-1' : 'min-h-20 flex-1 sm:max-h-104'"
    >
      <MapZoom
        v-if="question.type === 'map'"
        :key="question.image"
        :src="question.image"
        :alt="IMAGE_ALT.map"
      />
      <img
        v-else
        :key="question.image"
        :src="question.image"
        :alt="IMAGE_ALT[question.type]"
        width="640"
        height="480"
        fetchpriority="high"
        class="aspect-4/3 rounded-xl"
        :class="named ? 'h-20 w-auto short:h-16 sm:h-24' : 'h-auto max-h-full w-auto max-w-full'"
      />
    </div>

    <p
      v-if="named"
      class="text-center font-extrabold leading-tight text-balance"
      :class="question.countryName.length > 18 ? 'text-xl short:text-lg' : 'text-2xl short:text-xl'"
    >{{ question.countryName }}</p>

    <h2
      v-if="!named"
      ref="heading"
      tabindex="-1"
      class="text-center text-xl font-bold leading-tight text-balance"
    >
      {{ PROMPTS[question.type] }}
    </h2>

    <ul class="grid gap-2 short:gap-1.5 sm:grid-cols-2 sm:gap-3" :class="named && 'mt-2'">
      <li v-for="(option, i) in question.options" :key="`${number}-${i}`">
        <button
          type="button"
          class="flex min-h-13 short:min-h-11 w-full items-center justify-between gap-2 rounded-xl px-4 py-2 text-left text-lg font-semibold leading-tight transition sm:min-h-16"
          :class="OPTION_CLASS[optionState(i)]"
          :aria-disabled="revealed"
          @click="game.choose(i)"
        >
          {{ option }}
          <svg v-if="optionState(i) === 'correct'" viewBox="0 0 24 24" class="size-6 shrink-0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Správná odpověď"><path d="m5 13 5 5L20 7" /></svg>
          <svg v-else-if="optionState(i) === 'wrong'" viewBox="0 0 24 24" class="size-6 shrink-0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" role="img" aria-label="Tvoje odpověď, špatně"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </li>
    </ul>

    <!-- Space is always reserved so nothing jumps when the button appears. -->
    <div class="h-14 shrink-0 short:h-12">
      <button v-if="revealed" ref="nextButton" type="button" class="h-full w-full rounded-xl bg-sun text-lg font-bold text-deep transition active:scale-[.98]" @click="game.next()">
        {{ number === total ? 'Zobrazit výsledek' : 'Další otázka' }}
      </button>
    </div>
    <p class="sr-only" aria-live="polite">
      {{ revealed ? (isCorrect ? 'Správně!' : `Špatně. Správná odpověď: ${question.options[question.correctIndex]}`) : '' }}
    </p>
  </main>
</template>
