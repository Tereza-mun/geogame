<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import HomeScreen from './components/HomeScreen.vue'
import QuestionScreen from './components/QuestionScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import type { Mode } from './game/types'
import { useGameStore } from './stores/game'

const game = useGameStore()

// Make the phone's back button return to the start screen instead of leaving the game.
function start(mode: Mode) {
  history.pushState({ playing: true }, '')
  game.start(mode)
}
function goHome() {
  if (history.state?.playing) history.back()
  else game.quit()
}
onMounted(() => {
  if (history.state?.playing) history.replaceState(null, '') // page was reloaded mid-game
  window.addEventListener('popstate', game.quit)
})
onBeforeUnmount(() => window.removeEventListener('popstate', game.quit))
</script>

<template>
  <HomeScreen v-if="!game.session" @start="start" />
  <ResultScreen v-else-if="game.session.phase === 'finished'" @home="goHome" />
  <QuestionScreen v-else @quit="goHome" />
</template>
