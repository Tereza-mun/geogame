<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { questionsFor, scoreOf } from '../game/session'
import { isAvatarId } from '../lib/profile'
import { useGameStore } from '../stores/game'
import AvatarIcon from './AvatarIcon.vue'
import HomeButton from './HomeButton.vue'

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
const confetti = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 17) % 100}%`,
  delay: `${(i % 9) * 0.12}s`,
  duration: `${2.4 + (i % 5) * 0.25}s`,
  color: ['#ffc84a', '#e4572e', '#fffdf7', '#3dbe74', '#cfe6ea'][i % 5],
  rotate: `${(i * 37) % 360}deg`,
}))

onMounted(() => {
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
  if (game.session) game.prepare(mode.value, game.session.continent) // so "play again" starts instantly
})
</script>

<template>
  <main v-if="game.duo" class="screen gap-3 pb-16 short:gap-2 land:grid land:max-w-3xl land:grid-cols-2 land:items-center land:gap-x-6 land:pb-14">
    <div v-if="winner" class="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      <span
        v-for="(piece, i) in confetti"
        :key="i"
        class="confetti absolute top-[-1.5rem] h-3 w-2 rounded-sm"
        :style="{ left: piece.left, background: piece.color, animationDelay: piece.delay, animationDuration: piece.duration, '--spin': piece.rotate }"
      />
    </div>
    <div class="grid gap-3 land:gap-2">
      <header class="shrink-0 pt-2 text-center short:pt-0 land:pt-0">
        <svg viewBox="0 0 64 64" class="mx-auto h-12 w-12 short:h-10 short:w-10 land:h-8 land:w-8" aria-hidden="true">
          <path fill="#ffc84a" d="M20 8h24v6h8a8 8 0 0 1-8 12.6A14 14 0 0 1 34 38v6h8v6H22v-6h8v-6a14 14 0 0 1-10-11.4A8 8 0 0 1 12 14h8V8z" />
          <path fill="#e4572e" d="M24 50h16v6H24z" />
          <path fill="none" stroke="#12363f" stroke-width="2.5" d="M20 14h-6a4 4 0 0 0 4 8M44 14h6a4 4 0 0 1-4 8" />
        </svg>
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
        <button type="button" class="h-12 rounded-2xl bg-sun text-lg font-extrabold text-deep transition active:scale-[.98]" @click="game.start(mode, game.session?.continent)">
          Hrát znovu
        </button>
        <button type="button" class="h-12 rounded-2xl bg-deep-2 text-lg font-bold transition active:scale-[.98]" @click="$emit('home')">
          Jiný kvíz
        </button>
      </div>
    </div>
    <HomeButton @click="$emit('start')" />
  </main>

  <main v-else class="screen gap-6 pb-0!">
    <div v-if="game.justCompletedCollection" class="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      <span
        v-for="(piece, i) in confetti"
        :key="i"
        class="confetti absolute top-[-1.5rem] h-3 w-2 rounded-sm"
        :style="{ left: piece.left, background: piece.color, animationDelay: piece.delay, animationDuration: piece.duration, '--spin': piece.rotate }"
      />
    </div>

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
      <p class="text-2xl font-extrabold">Máš celou sbírku!</p>
      <p class="mt-1 font-semibold">Všech {{ game.countries.length }} zemí je tvých.</p>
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
      <button type="button" class="flex h-14 items-center justify-center gap-2 rounded-xl bg-deep-2 px-5 text-lg font-bold" @click="$emit('home')">
        <svg viewBox="0 0 24 24" class="size-6 shrink-0" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 11.5 12 4.5l8 7" />
          <path d="M6.5 10.5V19.5h11V10.5" />
        </svg>
        Domů
      </button>
      <button type="button" class="flex h-14 items-center justify-center gap-2 rounded-xl bg-sun text-lg font-bold text-deep transition active:scale-[.98]" @click="game.start(mode, game.session?.continent)">
        <svg viewBox="0 0 24 24" class="size-6 shrink-0" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4.5 12a7.5 7.5 0 0 1 12.7-5.4" />
          <path d="M17.5 4.5v4h-4" />
          <path d="M19.5 12a7.5 7.5 0 0 1-12.7 5.4" />
          <path d="M6.5 19.5v-4h4" />
        </svg>
        Hrát znovu
      </button>
    </footer>
  </main>
</template>

<style scoped>
.confetti {
  animation-name: fall;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
@keyframes fall {
  to {
    transform: translateY(110vh) rotate(var(--spin));
    opacity: 0.2;
  }
}
@media (prefers-reduced-motion: reduce) {
  .confetti {
    display: none;
  }
}
</style>
