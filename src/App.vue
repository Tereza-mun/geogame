<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import CollectionScreen from './components/CollectionScreen.vue'
import ContinentScreen from './components/ContinentScreen.vue'
import HomeScreen from './components/HomeScreen.vue'
import LengthScreen from './components/LengthScreen.vue'
import OpponentScreen from './components/OpponentScreen.vue'
import PlayersScreen from './components/PlayersScreen.vue'
import QuestionScreen from './components/QuestionScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import WelcomeScreen from './components/WelcomeScreen.vue'
import { isCollectionTheme, type CollectionTheme } from './game/collection'
import { isContinent } from './game/continents'
import type { Continent, Mode } from './game/types'
import { clearOpponent, loadOpponent, saveOpponent } from './lib/opponent'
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
const pickingPlayers = ref(false)
const pickingOpponent = ref(false)
const opponent = ref<Profile | null>(loadOpponent())

const MODES: Mode[] = ['flag', 'capital', 'map', 'currency', 'neighbors', 'continent', 'mix']
function isMode(value: unknown): value is Mode {
  return typeof value === 'string' && MODES.includes(value as Mode)
}

// Make the phone's back button return to the start screen instead of leaving the game.
function saveWelcome(next: Profile) {
  saveProfile(next)
  profile.value = next
}
function askPlayers(mode: Mode, continent?: Continent) {
  pending.value = { mode, continent }
  pickingPlayers.value = true
  pickingOpponent.value = false
  history.pushState({ playersPick: true, mode, continent }, '')
}
function start(mode: Mode) {
  askPlayers(mode)
}
function choosePlayers(duo: boolean) {
  if (!pending.value || !profile.value) return
  if (duo) {
    pickingOpponent.value = true
    history.pushState({ opponentPick: true, mode: pending.value.mode, continent: pending.value.continent }, '')
    return
  }
  game.setPlayers(profile.value)
  pickingPlayers.value = false
  history.pushState({ lengthPick: true, mode: pending.value.mode, continent: pending.value.continent }, '')
}
function startDuo(next: Profile) {
  if (!pending.value || !profile.value) return
  saveOpponent(next)
  opponent.value = next
  game.setPlayers(profile.value, next)
  history.pushState({ playing: true, continent: pending.value.continent, duo: true }, '')
  const { mode, continent } = pending.value
  pending.value = null
  pickingPlayers.value = false
  pickingOpponent.value = false
  showContinents.value = false
  game.start(mode, continent)
}
function resetOpponent() {
  clearOpponent()
  opponent.value = null
}
function startWithLength(length: RoundLength) {
  if (!pending.value) return
  const { mode, continent } = pending.value
  game.setLength(length)
  history.pushState({ playing: true, continent }, '')
  pending.value = null
  pickingPlayers.value = false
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
  askPlayers('continent', continent)
}
function goHome() {
  // A country sheet sits on top of the collection, so leaving needs two steps back.
  if (history.state?.country) history.go(-2)
  else if (history.state?.playing || history.state?.collection || history.state?.continents || history.state?.lengthPick || history.state?.playersPick || history.state?.opponentPick) history.back()
  else {
    game.quit()
    pending.value = null
    pickingPlayers.value = false
    pickingOpponent.value = false
    showCollection.value = false
    showContinents.value = false
  }
}
function goStart() {
  const state = history.state
  if (!state?.playersPick && !state?.lengthPick && !state?.opponentPick && !state?.playing && !state?.continents) {
    goHome()
    return
  }
  let steps = 1
  if (state.lengthPick || state.opponentPick || state.playing) steps += 1
  if (state.playing) steps += 1
  if (isContinent(state.continent)) steps += 1
  history.go(-steps)
}
function leaveResults() {
  // Return past the setup screens to the start screen. A continent round also sits on the continent list.
  if (history.state?.playing && history.state?.continent) history.go(-4)
  else if (history.state?.playing) history.go(-3)
  else goHome()
}
function onPop() {
  game.quit()
  showCollection.value = Boolean(history.state?.collection)
  showContinents.value = Boolean(history.state?.continents)
  pickingPlayers.value = Boolean(history.state?.playersPick || history.state?.lengthPick || history.state?.opponentPick)
  pickingOpponent.value = Boolean(history.state?.opponentPick)
  const setup = history.state?.playersPick || history.state?.lengthPick || history.state?.opponentPick
  pending.value = setup && isMode(history.state.mode)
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
  if (history.state?.playing || history.state?.collection || history.state?.continents || history.state?.lengthPick || history.state?.playersPick || history.state?.opponentPick) history.replaceState(null, '')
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
  <OpponentScreen
    v-else-if="pickingOpponent && pending && !game.session"
    :saved="opponent"
    @home="goHome"
    @start="goStart"
    @done="startDuo"
    @reset="resetOpponent"
  />
  <LengthScreen
    v-else-if="pending && !pickingPlayers && !game.session"
    :mode="pending.mode"
    :continent="pending.continent"
    @home="goHome"
    @start="goStart"
    @pick="startWithLength"
  />
  <PlayersScreen
    v-else-if="pending && pickingPlayers && !game.session"
    :mode="pending.mode"
    :continent="pending.continent"
    @home="goHome"
    @start="goStart"
    @pick="choosePlayers"
  />
  <ContinentScreen v-else-if="showContinents && !game.session" @home="goHome" @start="goStart" @pick="startContinent" />
  <HomeScreen v-else-if="!game.session" :profile="profile!" @start="start" @collection="openCollection" @continents="openContinents" />
  <ResultScreen v-else-if="game.session.phase === 'finished'" @home="leaveResults" @start="goStart" />
  <QuestionScreen v-else @quit="goHome" />
</template>
