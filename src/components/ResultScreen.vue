<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { useGameStore } from '../stores/game'

defineEmits<{ home: [] }>()
const game = useGameStore()
const heading = useTemplateRef('heading')

const mode = computed(() => game.session!.mode)
const total = computed(() => game.session!.questions.length)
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
  game.prepare(mode.value, game.session?.continent) // so "play again" starts instantly
})
</script>

<template>
  <main class="screen gap-6 pb-0!">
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
      <button type="button" class="h-14 rounded-xl bg-deep-2 px-6 text-lg font-bold" @click="$emit('home')">Domů</button>
      <button type="button" class="h-14 rounded-xl bg-sun text-lg font-bold text-deep transition active:scale-[.98]" @click="game.start(mode, game.session?.continent)">Hrát znovu</button>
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
