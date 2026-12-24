<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import CollectionScreen from './components/CollectionScreen.vue'
import HomeScreen from './components/HomeScreen.vue'
import QuestionScreen from './components/QuestionScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import type { Mode } from './game/types'
import { useGameStore } from './stores/game'

const game = useGameStore()
const showCollection = ref(false)

// Make the phone's back button return to the start screen instead of leaving the game.
function start(mode: Mode) {
  history.pushState({ playing: true }, '')
  game.start(mode)
}
function openCollection() {
  history.pushState({ collection: true }, '')
  showCollection.value = true
}
function goHome() {
  if (history.state?.playing || history.state?.collection) history.back()
  else {
    game.quit()
    showCollection.value = false
  }
}
function onPop() {
  game.quit()
  showCollection.value = false
}
onMounted(() => {
  if (history.state?.playing || history.state?.collection) history.replaceState(null, '')
  window.addEventListener('popstate', onPop)
})
onBeforeUnmount(() => window.removeEventListener('popstate', onPop))
</script>

<template>
  <CollectionScreen v-if="showCollection" @home="goHome" />
  <HomeScreen v-else-if="!game.session" @start="start" @collection="openCollection" />
  <ResultScreen v-else-if="game.session.phase === 'finished'" @home="goHome" />
  <QuestionScreen v-else @quit="goHome" />
</template>
