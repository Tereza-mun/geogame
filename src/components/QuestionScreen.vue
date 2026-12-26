<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { correctAnswerText, isCorrectAnswer } from '../game/questions'
import type { QuestionType } from '../game/types'
import { isAvatarId } from '../lib/profile'
import { preloadImage } from '../lib/preload'
import { useGameStore } from '../stores/game'
import AvatarIcon from '../ui/AvatarIcon.vue'
import AnswerButton from '../ui/AnswerButton.vue'
import CloseIcon from '../ui/icons/CloseIcon.vue'
import IconButton from '../ui/IconButton.vue'
import ProgressBar from '../ui/ProgressBar.vue'
import UiButton from '../ui/UiButton.vue'
import MapZoom from './MapZoom.vue'

defineEmits<{ quit: [] }>()
const game = useGameStore()
const heading = useTemplateRef('heading')
const nextButton = useTemplateRef('nextButton')
const continueButton = useTemplateRef('continueButton')
const turnReady = ref(false)
const turnArmed = ref(false)
const rulesOpen = ref(game.session?.mode === 'neighbors')
const rulesArmed = ref(false)
const rulesButton = useTemplateRef('rulesButton')
let turnArmTimer = 0
let rulesArmTimer = 0

const question = computed(() => game.question)
const duo = computed(() => game.duo)
const total = computed(() => (duo.value ? game.playerTurn.total : game.session?.questions.length ?? 0))
const number = computed(() => (duo.value ? game.playerTurn.number : (game.session?.current ?? 0) + 1))
const playerAvatar = computed(() => (isAvatarId(game.currentPlayer?.avatar) ? game.currentPlayer.avatar : null))
const revealed = computed(() => game.session?.phase === 'reveal')
const turnOpen = computed(() => !rulesOpen.value && duo.value && !revealed.value && !turnReady.value && Boolean(game.currentPlayer))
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
  language: 'Jaký je jazyk této země:',
  neighbors: 'Urči sousedy:',
}
const IMAGE_ALT: Record<QuestionType, string> = {
  flag: 'Vlajka hádané země',
  map: 'Mapa s vyznačenou hádanou zemí',
  capital: '',
  currency: '',
  language: '',
  neighbors: '',
}
const named = computed(() => question.value?.type === 'capital' || question.value?.type === 'currency' || question.value?.type === 'language')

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
function chooseOption(index: number) {
  if (revealed.value || turnOpen.value || rulesOpen.value) return
  if (neighbors.value) picked.value ^= 1 << index
  else game.choose(index)
}

function confirmNeighbors() {
  if (!neighbors.value || revealed.value || turnOpen.value || rulesOpen.value) return
  game.choose(picked.value)
}

function armTurn() {
  turnArmed.value = false
  window.clearTimeout(turnArmTimer)
  turnArmTimer = window.setTimeout(() => {
    turnArmed.value = true
  }, 400)
}

async function acceptTurn() {
  if (!turnArmed.value) return
  turnReady.value = true
  await nextTick()
  fitNeighborMap()
  heading.value?.focus({ preventScroll: true })
}

function armRules() {
  rulesArmed.value = false
  window.clearTimeout(rulesArmTimer)
  rulesArmTimer = window.setTimeout(() => {
    rulesArmed.value = true
  }, 400)
}

async function acceptRules() {
  if (!rulesArmed.value) return
  rulesOpen.value = false
  if (duo.value) armTurn()
  await nextTick()
  if (turnOpen.value) continueButton.value?.focus({ preventScroll: true })
  else {
    fitNeighborMap()
    heading.value?.focus({ preventScroll: true })
  }
}

function onKey(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (turnOpen.value || rulesOpen.value) return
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
  if (rulesOpen.value) {
    armRules()
    void nextTick(() => rulesButton.value?.focus({ preventScroll: true }))
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', fitNeighborMap)
  window.clearTimeout(turnArmTimer)
  window.clearTimeout(rulesArmTimer)
  neighborObserver?.disconnect()
})

watch(revealed, async (now) => {
  await nextTick()
  if (!now && turnOpen.value) {
    continueButton.value?.focus({ preventScroll: true })
    return
  }
  const target = now ? nextButton.value : heading.value
  target?.focus({ preventScroll: true })
})

watch(
  () => game.session?.current,
  async () => {
    turnReady.value = false
    if (duo.value && !rulesOpen.value) armTurn()
    await nextTick()
    if (turnOpen.value) continueButton.value?.focus({ preventScroll: true })
  },
  { immediate: true },
)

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
    :inert="turnOpen || rulesOpen || undefined"
    :class="[
      neighbors && (duo
        ? 'land:grid land:max-w-5xl land:grid-cols-[minmax(0,1.15fr)_minmax(17rem,22rem)] land:grid-rows-[auto_auto_minmax(0,1fr)] land:gap-x-5 land:gap-y-2 land:overflow-hidden'
        : 'land:grid land:max-w-5xl land:grid-cols-[minmax(0,1.15fr)_minmax(17rem,22rem)] land:grid-rows-[auto_minmax(0,1fr)] land:gap-x-5 land:gap-y-2 land:overflow-hidden'),
      duo && 'gap-2 overflow-hidden',
      !neighbors && 'land:gap-2 land:overflow-hidden',
    ]"
  >
    <header class="flex shrink-0 items-center gap-3" :class="neighbors && 'land:col-span-2'">
      <IconButton label="Ukončit hru" class="-ml-2 size-11 hover:bg-deep-2" @click="$emit('quit')">
        <CloseIcon icon-class="size-6" />
      </IconButton>
      <ProgressBar v-if="!duo" class="h-2.5 flex-1" label="Průběh hry" :value="number" :max="total" />
      <ProgressBar v-else class="hidden h-2.5 flex-1 sm:block short:hidden land:hidden" label="Průběh hry" :value="number" :max="total" />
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
        <AnswerButton
          :state="optionState(i)"
          :revealed="revealed"
          :pressed="neighbors ? (revealed ? ((game.answer ?? 0) & (1 << i)) !== 0 : (picked & (1 << i)) !== 0) : undefined"
          @click="chooseOption(i)"
        >
          {{ option }}
        </AnswerButton>
      </li>
    </ul>

    <!-- Space is always reserved so nothing jumps when the button appears. -->
    <div class="h-14 shrink-0 short:h-12 land:h-10">
      <UiButton v-if="revealed" ref="nextButton" radius="xl" weight="bold" class="h-full w-full text-lg" @click="game.next()">
        {{ (game.session?.current ?? 0) + 1 === (game.session?.questions.length ?? 0) ? 'Zobrazit výsledek' : 'Další otázka' }}
      </UiButton>
      <UiButton v-else-if="neighbors" radius="xl" weight="bold" class="h-full w-full text-lg" @click="confirmNeighbors()">
        Potvrdit
      </UiButton>
    </div>
    </div>
    <p class="sr-only" aria-live="polite">
      {{ revealed ? (isCorrect ? 'Správně!' : `Špatně. Správná odpověď: ${correctAnswerText(question)}`) : '' }}
    </p>
  </main>

  <Teleport to="body">
    <div
      v-if="rulesOpen"
      class="fixed inset-0 z-50 grid place-items-center bg-deep px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div class="pointer-events-none absolute inset-0 bg-[url('/world.svg')] bg-cover bg-center opacity-[0.08]" aria-hidden="true" />
      <IconButton label="Ukončit hru" class="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 size-11 hover:bg-deep-2" @click="$emit('quit')">
        <CloseIcon icon-class="size-6" />
      </IconButton>
      <section
        class="w-full max-w-sm rounded-3xl bg-deep-2 px-4 py-5 text-center text-paper"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-title"
      >
        <h2 id="rules-title" class="text-lg font-bold text-sea">Pozor</h2>
        <p class="mt-3 text-lg font-extrabold leading-snug text-balance">U tohoto kvízu může být správně i více odpovědí, vždy alespoň jedna.</p>
        <UiButton ref="rulesButton" class="mt-5 h-14 w-full text-lg" :disabled="!rulesArmed" @click="acceptRules">
          Pokračovat
        </UiButton>
      </section>
    </div>
    <div
      v-if="turnOpen && game.currentPlayer"
      class="fixed inset-0 z-50 grid place-items-center bg-deep px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div class="pointer-events-none absolute inset-0 bg-[url('/world.svg')] bg-cover bg-center opacity-[0.08]" aria-hidden="true" />
      <IconButton label="Ukončit hru" class="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 size-11 hover:bg-deep-2" @click="$emit('quit')">
        <CloseIcon icon-class="size-6" />
      </IconButton>
      <section
        class="w-full max-w-sm rounded-3xl bg-deep-2 px-4 py-5 text-center text-paper"
        role="dialog"
        aria-modal="true"
        aria-labelledby="turn-title"
      >
        <h2 id="turn-title" class="text-lg font-bold text-sea">Na řadě je</h2>
        <AvatarIcon v-if="playerAvatar" :avatar="playerAvatar" icon-class="mx-auto mt-4 size-20 rounded-full" />
        <p class="mt-3 truncate text-3xl font-extrabold">{{ game.currentPlayer.name }}</p>
        <UiButton ref="continueButton" class="mt-5 h-14 w-full text-lg" :disabled="!turnArmed" @click="acceptTurn">
          Pokračovat
        </UiButton>
      </section>
    </div>
  </Teleport>
</template>
