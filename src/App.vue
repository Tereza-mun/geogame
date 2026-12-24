<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import CollectionScreen from './components/CollectionScreen.vue'
import ContinentScreen from './components/ContinentScreen.vue'
import HomeScreen from './components/HomeScreen.vue'
import QuestionScreen from './components/QuestionScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import { isCollectionTheme, type CollectionTheme } from './game/collection'
import { isContinent } from './game/continents'
import type { Continent, Mode } from './game/types'
import { useGameStore } from './stores/game'

const game = useGameStore()
const showCollection = ref(false)
const showContinents = ref(false)
const collectionTheme = ref<CollectionTheme>('countries')
const collectionContinent = ref<Continent | null>(null)

// Make the phone's back button return to the start screen instead of leaving the game.
function start(mode: Mode) {
  history.pushState({ playing: true }, '')
  game.start(mode)
}
function openCollection(theme: CollectionTheme) {
  history.pushState({ collection: true, theme }, '')
  collectionTheme.value = theme
  collectionContinent.value = null
  showCollection.value = true
}
function openContinentCollection(continent: Continent) {
  history.pushState({ collection: true, theme: 'continent', continent }, '')
  collectionContinent.value = continent
}
function openContinents() {
  history.pushState({ continents: true }, '')
  showContinents.value = true
}
function startContinent(continent: Continent) {
  history.pushState({ playing: true, continent }, '')
  showContinents.value = false
  game.start('continent', continent)
}
function goHome() {
  // A country sheet sits on top of the collection, so leaving needs two steps back.
  if (history.state?.country) history.go(-2)
  else if (history.state?.playing || history.state?.collection || history.state?.continents) history.back()
  else {
    game.quit()
    showCollection.value = false
    showContinents.value = false
  }
}
function leaveResults() {
  // A continent round sits on top of the continent list; Domů returns to the start screen.
  if (history.state?.playing && history.state?.continent) history.go(-2)
  else goHome()
}
function onPop() {
  game.quit()
  showCollection.value = Boolean(history.state?.collection)
  showContinents.value = Boolean(history.state?.continents)
  if (showCollection.value) {
    collectionTheme.value = isCollectionTheme(history.state?.theme) ? history.state.theme : 'countries'
    collectionContinent.value = isContinent(history.state?.continent) ? history.state.continent : null
  } else collectionContinent.value = null
}
onMounted(() => {
  if (history.state?.playing || history.state?.collection || history.state?.continents) history.replaceState(null, '')
  window.addEventListener('popstate', onPop)
})
onBeforeUnmount(() => window.removeEventListener('popstate', onPop))
</script>

<template>
  <CollectionScreen
    v-if="showCollection"
    :theme="collectionTheme"
    :continent="collectionContinent"
    @home="goHome"
    @pick="openContinentCollection"
  />
  <ContinentScreen v-else-if="showContinents && !game.session" @home="goHome" @pick="startContinent" />
  <HomeScreen v-else-if="!game.session" @start="start" @collection="openCollection" @continents="openContinents" />
  <ResultScreen v-else-if="game.session.phase === 'finished'" @home="leaveResults" />
  <QuestionScreen v-else @quit="goHome" />
</template>
