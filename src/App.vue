<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import CollectionScreen from './components/CollectionScreen.vue'
import ContinentScreen from './components/ContinentScreen.vue'
import HomeScreen from './components/HomeScreen.vue'
import LengthScreen from './components/LengthScreen.vue'
import QuestionScreen from './components/QuestionScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import WelcomeScreen from './components/WelcomeScreen.vue'
import { isCollectionTheme, type CollectionTheme } from './game/collection'
import { isContinent } from './game/continents'
import type { Continent, Mode } from './game/types'
import { loadProfile, saveProfile, type Profile } from './lib/profile'
import type { RoundLength } from './lib/roundLength'
import { useGameStore } from './stores/game'

const game = useGameStore()
const profile = ref<Profile | null>(loadProfile())
const showCollection = ref(false)
const showContinents = ref(false)
const collectionTheme = ref<CollectionTheme>('countries')
const collectionContinent = ref<Continent | null>(null)
const pending = ref<{ mode: Mode; continent?: Continent } | null>(null)

const MODES: Mode[] = ['flag', 'capital', 'map', 'currency', 'neighbors', 'continent', 'mix']
function isMode(value: unknown): value is Mode {
  return typeof value === 'string' && MODES.includes(value as Mode)
}

// Make the phone's back button return to the start screen instead of leaving the game.
function saveWelcome(next: Profile) {
  saveProfile(next)
  profile.value = next
}
function askLength(mode: Mode, continent?: Continent) {
  pending.value = { mode, continent }
  history.pushState({ lengthPick: true, mode, continent }, '')
}
function start(mode: Mode) {
  askLength(mode)
}
function startWithLength(length: RoundLength) {
  if (!pending.value) return
  const { mode, continent } = pending.value
  game.setLength(length)
  history.pushState({ playing: true, continent }, '')
  pending.value = null
  showContinents.value = false
  game.start(mode, continent)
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
  askLength('continent', continent)
}
function goHome() {
  // A country sheet sits on top of the collection, so leaving needs two steps back.
  if (history.state?.country) history.go(-2)
  else if (history.state?.playing || history.state?.collection || history.state?.continents || history.state?.lengthPick) history.back()
  else {
    game.quit()
    pending.value = null
    showCollection.value = false
    showContinents.value = false
  }
}
function leaveResults() {
  // A continent round sits on top of the continent list and the length choice; Domů returns to the start screen.
  if (history.state?.playing && history.state?.continent) history.go(-3)
  else if (history.state?.playing) history.go(-2)
  else goHome()
}
function onPop() {
  game.quit()
  showCollection.value = Boolean(history.state?.collection)
  showContinents.value = Boolean(history.state?.continents)
  pending.value = history.state?.lengthPick && isMode(history.state.mode)
    ? {
        mode: history.state.mode,
        continent: isContinent(history.state.continent) ? history.state.continent : undefined,
      }
    : null
  if (showCollection.value) {
    collectionTheme.value = isCollectionTheme(history.state?.theme) ? history.state.theme : 'countries'
    collectionContinent.value = isContinent(history.state?.continent) ? history.state.continent : null
  } else collectionContinent.value = null
}
onMounted(() => {
  if (history.state?.playing || history.state?.collection || history.state?.continents || history.state?.lengthPick) history.replaceState(null, '')
  window.addEventListener('popstate', onPop)
})
onBeforeUnmount(() => window.removeEventListener('popstate', onPop))
</script>

<template>
  <WelcomeScreen v-if="!profile" @done="saveWelcome" />
  <CollectionScreen
    v-else-if="showCollection"
    :theme="collectionTheme"
    :continent="collectionContinent"
    @home="goHome"
    @pick="openContinentCollection"
  />
  <LengthScreen
    v-else-if="pending && !game.session"
    :mode="pending.mode"
    :continent="pending.continent"
    @home="goHome"
    @pick="startWithLength"
  />
  <ContinentScreen v-else-if="showContinents && !game.session" @home="goHome" @pick="startContinent" />
  <HomeScreen v-else-if="!game.session" :profile="profile!" @start="start" @collection="openCollection" @continents="openContinents" />
  <ResultScreen v-else-if="game.session.phase === 'finished'" @home="leaveResults" />
  <QuestionScreen v-else @quit="goHome" />
</template>
