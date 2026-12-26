<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import AvatarIcon from '../ui/AvatarIcon.vue'
import AvatarPicker from '../ui/AvatarPicker.vue'
import Confetti from '../ui/Confetti.vue'
import CheckIcon from '../ui/icons/CheckIcon.vue'
import ChevronRightIcon from '../ui/icons/ChevronRightIcon.vue'
import CompassIcon from '../ui/icons/CompassIcon.vue'
import CrownIcon from '../ui/icons/CrownIcon.vue'
import StarIcon from '../ui/icons/StarIcon.vue'
import TrophyIcon from '../ui/icons/TrophyIcon.vue'
import QuizIcon from '../ui/QuizIcon.vue'
import CloseButton from '../ui/CloseButton.vue'
import UiButton from '../ui/UiButton.vue'
import UiInput from '../ui/UiInput.vue'
import type { CollectionTheme } from '../game/collection'
import type { Mode } from '../game/types'
import { levelTitle, nextLevel } from '../lib/level'
import { winRate } from '../lib/matchStats'
import { AVATARS, MAX_NAME, cleanName, type AvatarId, type Profile } from '../lib/profile'
import { useGameStore } from '../stores/game'

const props = defineProps<{ profile: Profile }>()
const game = useGameStore()
const showStats = ref(false)
const showName = ref(false)
const celebrationOpen = ref(false)
const draftName = ref('')
const draftAvatar = ref<AvatarId>('01')
const avatarsOpen = ref(false)
const rate = computed(() => winRate(game.matches ?? { wins: 0, played: 0, ties: 0 }))
const canSaveName = computed(() => cleanName(draftName.value).length > 0)
const canSaveAvatar = computed(() => draftAvatar.value !== props.profile.avatar)
const previewAvatars = computed(() => {
  const start = Math.max(0, AVATARS.indexOf(props.profile.avatar))
  return [0, 1, 2, 3].map((offset) => AVATARS[(start + offset) % AVATARS.length]!)
})
const badge = computed(() => levelTitle(game.level))
const upcomingLevel = computed(() => nextLevel(game.level))
const upcomingTitle = computed(() => (upcomingLevel.value ? levelTitle(upcomingLevel.value) : ''))
const profileLabel = computed(() => (game.levelUp ? 'Otevřít profil, můžeš postoupit na další úroveň' : 'Otevřít profil'))
const neededWord = computed(() => (upcomingLevel.value === 3 ? 'třikrát' : 'dvakrát'))

function collectionMode(id: CollectionTheme): Mode {
  return id === 'countries' ? 'map' : id
}

function openCelebration() {
  if (game.levelOffer || game.championWin) celebrationOpen.value = true
}

function closeCelebration() {
  if (game.levelUp) game.postponeLevelUp()
  if (game.championWin) game.markChampionCelebrated()
  celebrationOpen.value = false
}

function takeNextLevel() {
  game.advanceLevel()
  celebrationOpen.value = false
  showName.value = false
}

function closeStats() {
  showStats.value = false
}

function openName() {
  draftName.value = props.profile.name
  draftAvatar.value = props.profile.avatar
  avatarsOpen.value = false
  showName.value = true
}

function closeName() {
  showName.value = false
  avatarsOpen.value = false
}

function saveName() {
  const name = cleanName(draftName.value)
  if (!name) return
  emit('rename', { name, avatar: props.profile.avatar })
  closeName()
}

function openAvatars() {
  draftAvatar.value = props.profile.avatar
  avatarsOpen.value = true
}

function saveAvatar() {
  if (!canSaveAvatar.value) return
  emit('rename', { name: props.profile.name, avatar: draftAvatar.value })
  closeName()
}

function openAbout() {
  closeName()
  emit('about')
}

function onStatsKey(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (celebrationOpen.value) closeCelebration()
  else if (showName.value) closeName()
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

const emit = defineEmits<{ start: [mode: Mode]; collection: [theme: CollectionTheme]; continents: []; rename: [profile: Profile]; about: [] }>()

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
  openCelebration()
  setTimeout(() => ['flag', 'capital', 'map', 'currency', 'neighbors', 'mix'].forEach((mode) => game.prepare(mode as Mode)), 200)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onStatsKey))
</script>

<template>
  <main class="screen home gap-3 short:gap-2 land:gap-1 md:justify-center md:gap-5">
    <Confetti v-if="celebrationOpen" class="z-50" :count="56" loop />
    <header class="flex shrink-0 flex-col gap-2 land:flex-row land:items-center land:justify-between land:gap-3">
      <div class="order-1 flex min-w-0 justify-end land:order-2 land:max-w-[58%]">
        <div
          class="flex min-w-0 max-w-full items-center gap-1.5 rounded-full bg-abyss py-0.5 pl-1 md:gap-2 md:py-1 md:pl-1.5"
          :class="(game.matches?.played ?? 0) > 0 ? 'pr-1' : 'pr-2.5'"
        >
          <button
            type="button"
            class="flex min-w-0 items-center gap-1.5 rounded-full py-0.5 pr-0.5 text-left md:gap-2"
            :aria-label="profileLabel"
            @click="openName"
          >
            <AvatarIcon :avatar="profile.avatar" icon-class="size-6 shrink-0 rounded-full md:size-7" />
            <span class="flex min-w-0 items-center gap-1">
              <span class="min-w-0 truncate text-sm font-extrabold md:text-base">{{ profile.name }}</span>
              <span
                v-if="badge"
                class="grid size-3.5 shrink-0 place-items-center rounded-full bg-sun text-deep md:size-4"
                role="img"
                :aria-label="badge"
              >
                <StarIcon v-if="game.level === 2" icon-class="size-2 md:size-2.5" />
                <CrownIcon v-else icon-class="size-2 md:size-2.5" />
              </span>
            </span>
            <span v-if="game.levelUp" class="size-2 shrink-0 rounded-full bg-sun" aria-hidden="true" />
          </button>
          <button
            v-if="(game.matches?.played ?? 0) > 0"
            type="button"
            class="flex h-7 shrink-0 items-center gap-0.5 rounded-full px-1.5 text-sun hover:bg-deep md:h-8"
            :aria-label="`Výhry: ${game.matches?.wins ?? 0}. Zobrazit statistiky zápasů`"
            @click="showStats = true"
          >
            <TrophyIcon icon-class="size-4 shrink-0 md:size-5" />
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
          Tvé kolekce
        </h2>
        <div class="grid grid-cols-3 gap-2">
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
            <QuizIcon
              :mode="collectionMode(item.id)"
              :icon-class="item.id === 'currency' ? 'h-6 w-5 shrink-0 md:h-7 md:w-6 land:h-6 land:w-5' : 'h-6 w-6 shrink-0 md:h-7 md:w-7 land:h-6 land:w-6'"
            />
          </span>
          <span v-if="item.done !== item.needed" class="flex min-w-0 flex-1 items-center md:items-baseline">
            <span class="inline-flex flex-col items-center tabular-nums leading-none md:flex-row md:items-baseline md:gap-px md:leading-tight">
              <span class="text-base font-extrabold land:text-sm md:text-lg">{{ item.done }}</span>
              <span class="text-[10px] font-bold land:text-[10px] md:text-sm">/{{ item.needed }}</span>
            </span>
          </span>
          <span v-else class="min-w-0 flex-1" aria-hidden="true" />
          <span
            v-if="item.done === item.needed"
            class="grid size-5 shrink-0 place-items-center rounded-full bg-deep text-[#3dbe74] land:size-4 md:size-6"
            aria-hidden="true"
          >
            <CheckIcon icon-class="size-3 land:size-2.5 md:size-3.5" :stroke-width="3.5" />
          </span>
          <ChevronRightIcon icon-class="size-4 shrink-0 text-deep/80 land:size-3.5 md:size-5" />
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
          <CloseButton @click="closeStats" />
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
      <section class="max-h-[min(36rem,calc(100dvh-3rem))] w-full max-w-sm overflow-y-auto rounded-3xl bg-deep-2 px-4 py-4 text-paper" role="dialog" aria-modal="true" aria-labelledby="rename-title">
        <div class="flex items-start justify-between gap-3 border-b border-paper/15 pb-3">
          <h2 id="rename-title" class="text-2xl font-extrabold">Tvůj profil</h2>
          <CloseButton @click="closeName" />
        </div>
        <p class="mt-3 text-base font-bold text-paper">Úroveň: {{ game.level }} / 3</p>
        <div class="mt-3 grid grid-cols-3 gap-2 text-center">
          <div>
            <span
              class="mx-auto grid size-12 place-items-center rounded-full bg-sun text-deep"
              :class="game.level === 1 ? 'ring-2 ring-paper ring-offset-2 ring-offset-deep-2' : ''"
              role="img"
              :aria-label="game.level === 1 ? 'Odznak Základní, aktivní' : 'Odznak Základní'"
            >
              <CompassIcon icon-class="size-7" />
            </span>
            <span class="mt-2 block text-xs font-extrabold text-sun">Základní</span>
          </div>
          <div>
            <span
              class="mx-auto grid size-12 place-items-center rounded-full"
              :class="[game.level >= 2 ? 'bg-sun text-deep' : 'bg-deep text-sea/45', game.level === 2 ? 'ring-2 ring-paper ring-offset-2 ring-offset-deep-2' : '']"
              role="img"
              :aria-label="game.level >= 2 ? 'Odznak Expert' : 'Odznak Expert, zatím nezískaný'"
            >
              <StarIcon icon-class="size-7" />
            </span>
            <span class="mt-2 block text-xs font-extrabold" :class="game.level >= 2 ? 'text-sun' : 'text-sea/45'">Expert</span>
          </div>
          <div>
            <span
              class="mx-auto grid size-12 place-items-center rounded-full"
              :class="[game.level >= 3 ? 'bg-sun text-deep' : 'bg-deep text-sea/45', game.level === 3 ? 'ring-2 ring-paper ring-offset-2 ring-offset-deep-2' : '']"
              role="img"
              :aria-label="game.level >= 3 ? 'Odznak Šampion' : 'Odznak Šampion, zatím nezískaný'"
            >
              <CrownIcon icon-class="size-7" />
            </span>
            <span class="mt-2 block text-xs font-extrabold" :class="game.level >= 3 ? 'text-sun' : 'text-sea/45'">Šampion</span>
          </div>
        </div>
        <div v-if="game.levelUp" class="mt-5">
          <h3 class="text-base font-extrabold">Můžeš postoupit na další úroveň:</h3>
          <UiButton class="mt-3 h-14 w-full text-lg" @click="takeNextLevel">
            Jít na další úroveň
          </UiButton>
        </div>
        <h3 class="text-base font-extrabold" :class="game.levelUp ? 'mt-8' : 'mt-7'">Změnit přezdívku</h3>
        <form class="mt-1.5 flex items-center gap-2" @submit.prevent="saveName">
          <UiInput
            v-model="draftName"
            name="name"
            autocomplete="nickname"
            aria-label="Přezdívka"
            :maxlength="MAX_NAME"
            class="h-12 min-w-0 flex-1 text-base"
            placeholder="Přezdívka"
          />
          <UiButton type="submit" class="h-12 shrink-0 px-4 text-base" :disabled="!canSaveName">
            Uložit
          </UiButton>
        </form>
        <h3 class="mt-7 text-base font-extrabold">Změnit avatar</h3>
        <button
          v-if="!avatarsOpen"
          type="button"
          class="mt-1.5 grid w-full grid-cols-4 gap-2"
          aria-expanded="false"
          aria-label="Zobrazit všechny avatary"
          @click="openAvatars"
        >
          <span
            v-for="item in previewAvatars"
            :key="item"
            class="grid place-items-center rounded-2xl p-1.5"
            :class="item === profile.avatar ? 'bg-sun' : 'bg-abyss'"
          >
            <AvatarIcon :avatar="item" icon-class="size-12" />
          </span>
        </button>
        <div v-else class="mt-1.5">
          <AvatarPicker v-model="draftAvatar" icon-class="size-12" />
          <UiButton class="mt-3 h-12 w-full text-base" :disabled="!canSaveAvatar" @click="saveAvatar">
            Uložit
          </UiButton>
        </div>
        <button
          type="button"
          class="mt-4 flex w-full items-center gap-2 border-t border-paper/15 pt-3 text-left text-sm font-extrabold text-sun"
          @click="openAbout"
        >
          <span class="grid size-6 shrink-0 place-items-center rounded-full bg-sun text-sm font-extrabold text-deep" aria-hidden="true">?</span>
          Jak hrát
        </button>
      </section>
    </div>
    <div
      v-if="celebrationOpen"
      class="fixed inset-0 z-50 grid place-items-end bg-abyss/70 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-8 sm:place-items-center"
      @click.self="closeCelebration"
    >
      <section class="w-full max-w-sm rounded-3xl bg-deep-2 px-4 py-5 text-center text-paper" role="dialog" aria-modal="true" aria-labelledby="level-title">
        <span class="mx-auto grid size-14 place-items-center rounded-full bg-sun text-deep" aria-hidden="true">
          <StarIcon v-if="upcomingLevel === 2" icon-class="size-8" />
          <CrownIcon v-else icon-class="size-8" />
        </span>
        <h2 id="level-title" class="mt-3 text-2xl font-extrabold">Gratulujeme!</h2>
        <p v-if="game.levelUp" class="mt-2 text-sea">
          Krásný výsledek! Máš všechny kolekce. Získáváš úroveň {{ upcomingTitle }}, odznak a postupuješ na další úroveň. Pro úspěšné dokončení je opět potřeba posbírat všechny kolekce, jen každou odpověď bude potřeba trefit {{ neededWord }}. Hodně štěstí!
        </p>
        <p v-else class="mt-2 text-sea">
          Máš všechny kolekce na úrovni Šampion. Odznak zůstane u tvého jména.
        </p>
        <UiButton v-if="game.levelUp" class="mt-4 h-14 w-full text-lg" @click="takeNextLevel">
          Jít na další úroveň
        </UiButton>
        <button
          type="button"
          class="mt-2 h-12 w-full rounded-2xl font-bold text-sea"
          @click="closeCelebration"
        >
          {{ game.levelUp ? 'Zůstat u hotových kolekcí' : 'Zavřít' }}
        </button>
      </section>
    </div>
  </main>
</template>
