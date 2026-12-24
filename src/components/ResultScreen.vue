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

onMounted(() => {
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
  game.prepare(mode.value) // so "play again" starts instantly
})
</script>

<template>
  <main class="screen gap-6 pb-0!">
    <header class="pt-6 text-center">
      <h1 ref="heading" tabindex="-1">
        <span class="block text-7xl font-extrabold tabular-nums text-sun">{{ game.score }}<span class="text-4xl text-sea"> z {{ total }}</span></span>
        <span class="mt-2 block text-2xl font-bold">{{ message }}</span>
      </h1>
      <p class="mt-1 text-sea">
        {{ game.isNewBest ? 'Nový rekord!' : `Tvůj rekord: ${game.bestFor(mode) ?? 0} z ${total}` }}
      </p>
    </header>

    <p v-if="game.newlyCollected.length" class="rounded-xl bg-deep-2 px-4 py-3 text-center font-bold">
      Nově ve sbírce: {{ game.newlyCollected.map((c) => c.name).join(', ') }}
    </p>

    <section v-if="game.mistakes.length" class="flex-1">
      <h2 class="mb-3 text-lg font-bold">Na co se ještě podívat</h2>
      <ul class="grid gap-2">
        <li v-for="{ question, answer } in game.mistakes" :key="question.countryCode" class="flex items-center gap-4 rounded-xl bg-deep-2 p-3">
          <img :src="question.image" alt="" width="96" height="72" class="h-18 w-24 shrink-0 rounded-md" />
          <div class="min-w-0">
            <p v-if="question.type === 'capital'" class="text-sea">{{ question.countryName }}</p>
            <p class="text-lg font-bold leading-tight">{{ question.options[question.correctIndex] }}</p>
            <p class="text-sm text-sea">Tvoje odpověď: {{ answer }}</p>
          </div>
        </li>
      </ul>
    </section>
    <div v-else class="flex-1" />

    <footer class="sticky bottom-0 -mx-4 grid grid-cols-[auto_1fr] gap-3 bg-deep px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <button type="button" class="h-14 rounded-xl bg-deep-2 px-6 text-lg font-bold" @click="$emit('home')">Domů</button>
      <button type="button" class="h-14 rounded-xl bg-sun text-lg font-bold text-deep transition active:scale-[.98]" @click="game.start(mode)">Hrát znovu</button>
    </footer>
  </main>
</template>
