<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { questionsFor, scoreOf } from '../game/session'
import { isAvatarId } from '../lib/profile'
import { useGameStore } from '../stores/game'
import AvatarIcon from '../ui/AvatarIcon.vue'
import Confetti from '../ui/Confetti.vue'
import HomeButton from '../ui/HomeButton.vue'
import HomeIcon from '../ui/icons/HomeIcon.vue'
import RefreshIcon from '../ui/icons/RefreshIcon.vue'
import TrophyIcon from '../ui/icons/TrophyIcon.vue'
import UiButton from '../ui/UiButton.vue'

defineEmits<{ home: []; start: [] }>()
const game = useGameStore()
const heading = useTemplateRef('heading')

const mode = computed(() => game.session?.mode ?? 'mix')
const total = computed(() => game.session?.questions.length ?? 0)
const standings = computed(() =>
  (game.session?.players ?? []).map((player) => ({
    ...player,
    score: game.session ? scoreOf(game.session, player.id) : 0,
    total: game.session ? questionsFor(game.session, player.id) : 0,
    avatar: isAvatarId(player.avatar) ? player.avatar : null,
  })),
)
const winner = computed(() => {
  const [first, second] = standings.value
  if (!first || !second || first.score === second.score) return null
  return first.score > second.score ? first : second
})
const message = computed(() => {
  const share = game.score / total.value
  if (share === 1) return 'Bez jediné chyby!'
  if (share >= 0.8) return 'Skvělá práce!'
  if (share >= 0.5) return 'Dobrá hra!'
  return 'Příště to půjde líp!'
})
onMounted(() => {
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
  if (game.session) game.prepare(mode.value, game.session.continent) // so "play again" starts instantly
})
</script>

<template>
  <main v-if="game.duo" class="screen gap-3 pb-16 short:gap-2 land:grid land:max-w-3xl land:grid-cols-2 land:items-center land:gap-x-6 land:pb-14">
    <Confetti v-if="winner" class="z-40" />
    <div class="grid gap-3 land:gap-2">
      <header class="shrink-0 pt-2 text-center short:pt-0 land:pt-0">
        <TrophyIcon icon-class="mx-auto h-12 w-12 short:h-10 short:w-10 land:h-8 land:w-8" />
        <h1 ref="heading" tabindex="-1" class="mt-2 text-2xl font-extrabold short:text-xl land:mt-1 land:text-xl">
          {{ winner ? 'Gratulujeme!' : 'Remíza!' }}
        </h1>
        <p class="mt-1 text-sea">{{ winner ? `${winner.name} má nejvíc správných odpovědí.` : 'Oba hráči mají stejně správných odpovědí.' }}</p>
      </header>

      <section v-if="winner" class="shrink-0 rounded-2xl bg-sun px-4 py-3 text-center text-deep short:py-2 land:py-2">
        <AvatarIcon v-if="winner.avatar" :avatar="winner.avatar" icon-class="mx-auto size-16 short:size-12 land:size-10" />
        <p class="mt-2 text-2xl font-extrabold short:mt-1 short:text-xl land:mt-1 land:text-xl">{{ winner.name }}</p>
        <p class="mt-1 font-bold">{{ winner.score }} z {{ winner.total }}</p>
      </section>
    </div>

    <div class="grid gap-3 land:gap-2">
      <ul class="grid shrink-0 gap-2">
        <li v-for="player in standings" :key="player.id" class="flex items-center gap-3 rounded-2xl bg-deep-2 px-4 py-2.5">
          <AvatarIcon v-if="player.avatar" :avatar="player.avatar" icon-class="size-9 shrink-0" />
          <span class="min-w-0 flex-1 truncate font-extrabold">{{ player.name }}</span>
          <span class="font-bold tabular-nums">{{ player.score }} / {{ player.total }}</span>
        </li>
      </ul>

      <div class="mt-auto grid shrink-0 gap-2 land:mt-0">
        <UiButton class="h-12 text-lg" @click="game.start(mode, game.session?.continent)">
          Hrát znovu
        </UiButton>
        <UiButton variant="secondary" class="h-12 text-lg" @click="$emit('home')">
          Jiný kvíz
        </UiButton>
      </div>
    </div>
    <HomeButton @click="$emit('start')" />
  </main>

  <main v-else class="screen gap-6 pb-0!">
    <header class="pt-6 text-center">
      <h1 ref="heading" tabindex="-1">
        <span class="block text-7xl font-extrabold tabular-nums text-sun">{{ game.score }}<span class="text-4xl text-sea"> z {{ total }}</span></span>
        <span class="mt-2 block text-2xl font-bold">{{ message }}</span>
      </h1>
      <p class="mt-1 text-sea">
        {{ game.isNewBest ? 'Nový rekord!' : `Tvůj rekord: ${game.bestFor(mode, game.session?.continent) ?? 0} z ${total}` }}
      </p>
    </header>

    <section v-if="game.justCompletedCollection" class="rounded-2xl bg-sun px-4 py-5 text-center text-deep">
      <p class="text-2xl font-extrabold">Máš všechny kolekce!</p>
      <p class="mt-1 font-semibold">Na domovské stránce tě čeká oslava.</p>
    </section>

    <p v-if="game.newlyCollected.length" class="rounded-xl bg-deep-2 px-4 py-3 text-center font-bold">
      Nově ve sbírce: {{ game.newlyCollected.map((c) => c.name).join(', ') }}
    </p>

    <section v-if="game.mistakes.length" class="flex-1">
      <h2 class="mb-3 text-lg font-bold">Na co se ještě podívat</h2>
      <ul class="grid gap-2">
        <li v-for="{ question, answer, correct } in game.mistakes" :key="`${question.countryCode}-${question.type}`" class="flex items-center gap-4 rounded-xl bg-deep-2 p-3">
          <img :src="question.type === 'neighbors' ? `/neighbors/${question.countryCode}.svg` : question.image" alt="" width="96" height="72" class="h-18 w-24 shrink-0 rounded-md object-cover" />
          <div class="min-w-0">
            <p v-if="question.type === 'capital' || question.type === 'currency' || question.type === 'neighbors'" class="text-sea">{{ question.countryName }}</p>
            <p class="text-lg font-bold leading-tight">{{ correct }}</p>
            <p class="text-sm text-sea">Tvoje odpověď: {{ answer }}</p>
          </div>
        </li>
      </ul>
    </section>
    <div v-else class="flex-1" />

    <footer class="sticky bottom-0 -mx-4 grid grid-cols-[auto_1fr] gap-3 bg-deep px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <UiButton variant="secondary" radius="xl" weight="bold" class="flex h-14 items-center justify-center gap-2 px-5 text-lg" @click="$emit('home')">
        <HomeIcon icon-class="size-6 shrink-0" />
        Domů
      </UiButton>
      <UiButton radius="xl" weight="bold" class="flex h-14 items-center justify-center gap-2 text-lg" @click="game.start(mode, game.session?.continent)">
        <RefreshIcon icon-class="size-6 shrink-0" />
        Hrát znovu
      </UiButton>
    </footer>
  </main>
</template>
