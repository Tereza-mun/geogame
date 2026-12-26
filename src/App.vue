<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import AboutScreen from './components/AboutScreen.vue'
import CollectionScreen from './components/CollectionScreen.vue'
import ContinentScreen from './components/ContinentScreen.vue'
import HomeScreen from './components/HomeScreen.vue'
import LengthScreen from './components/LengthScreen.vue'
import OpponentScreen from './components/OpponentScreen.vue'
import PlayersScreen from './components/PlayersScreen.vue'
import QuestionScreen from './components/QuestionScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import UpdateBanner from './components/UpdateBanner.vue'
import WelcomeScreen from './components/WelcomeScreen.vue'
import { isCollectionTheme, type CollectionTheme } from './game/collection'
import { isContinent } from './game/continents'
import type { Continent, Mode } from './game/types'
import { clearOpponents, loadOpponents, saveOpponents } from './lib/opponent'
import { loadProfile, saveProfile, type Profile } from './lib/profile'
import type { RoundLength } from './lib/roundLength'
import { useGameStore } from './stores/game'

const game = useGameStore()
const profile = ref<Profile | null>(loadProfile())
const showCollection = ref(false)
const showContinents = ref(false)
const showAbout = ref(false)
const aboutIntro = ref(false)
const collectionTheme = ref<CollectionTheme>('countries')
const collectionContinent = ref<Continent | null>(null)
const pending = ref<{ mode: Mode; continent?: Continent } | null>(null)
const pickingPlayers = ref(false)
const pickingOpponent = ref(false)
const playerCount = ref(2)
const opponents = ref<Profile[]>(loadOpponents())
const updateBannerAllowed = computed(() => (!profile.value || (!showCollection.value && !showContinents.value && !pending.value && !game.session)) && !showAbout.value)

const MODES: Mode[] = ['flag', 'capital', 'map', 'currency', 'language', 'neighbors', 'continent', 'mix']
function isMode(value: unknown): value is Mode {
  return typeof value === 'string' && MODES.includes(value as Mode)
}

// Make the phone's back button return to the start screen instead of leaving the game.
function saveWelcome(next: Profile) {
  const first = !profile.value
  saveProfile(next)
  profile.value = next
  if (first) openAbout(true)
}
function askPlayers(mode: Mode, continent?: Continent) {
  walkingHome = false
  pending.value = { mode, continent }
  pickingPlayers.value = true
  pickingOpponent.value = false
  history.pushState({ playersPick: true, mode, continent }, '')
}
function start(mode: Mode) {
  askPlayers(mode)
}
function choosePlayers(count: number) {
  if (!pending.value || !profile.value) return
  if (count > 1) {
    playerCount.value = count
    pickingOpponent.value = true
    history.pushState({ opponentPick: true, count, mode: pending.value.mode, continent: pending.value.continent }, '')
    return
  }
  game.setPlayers(profile.value)
  pickingPlayers.value = false
  history.pushState({ lengthPick: true, mode: pending.value.mode, continent: pending.value.continent }, '')
}
function startMatch(next: Profile[]) {
  if (!pending.value || !profile.value) return
  const saved = [...next, ...opponents.value.slice(next.length)].slice(0, 3)
  saveOpponents(saved)
  opponents.value = saved
  game.setPlayers(profile.value, next)
  history.pushState({ playing: true, continent: pending.value.continent, duo: true }, '')
  const { mode, continent } = pending.value
  pending.value = null
  pickingPlayers.value = false
  pickingOpponent.value = false
  showContinents.value = false
  game.start(mode, continent)
}
function resetOpponents() {
  clearOpponents()
  opponents.value = []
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
  walkingHome = false
  history.pushState({ collection: true, theme }, '')
  collectionTheme.value = theme
  collectionContinent.value = null
  showCollection.value = true
}
function openContinentCollection(continent: Continent) {
  walkingHome = false
  history.pushState({ collection: true, theme: 'continent', continent }, '')
  collectionContinent.value = continent
}
function openContinents() {
  walkingHome = false
  history.pushState({ continents: true }, '')
  showContinents.value = true
}
function openAbout(intro = false) {
  walkingHome = false
  history.pushState({ about: true, intro }, '')
  aboutIntro.value = intro
  showAbout.value = true
}
function finishAbout() {
  aboutIntro.value = false
  goHome()
}
function startContinent(continent: Continent) {
  askPlayers('continent', continent)
}
function isAppScreen(state: typeof history.state) {
  return Boolean(state?.playing || state?.collection || state?.continents || state?.about || state?.lengthPick || state?.playersPick || state?.opponentPick || state?.country)
}
function showHome() {
  game.quit()
  pending.value = null
  pickingPlayers.value = false
  pickingOpponent.value = false
  showCollection.value = false
  showContinents.value = false
  showAbout.value = false
  aboutIntro.value = false
  collectionContinent.value = null
  window.scrollTo(0, 0)
}
let walkingHome = false
function settleHome() {
  walkingHome = false
  showHome()
  if (isAppScreen(history.state)) history.replaceState(null, '')
}
function continueHomeWalk() {
  if (!walkingHome) return
  if (isAppScreen(history.state)) history.back()
  else settleHome()
}
function goHome() {
  // A country sheet sits on top of the collection, so leaving needs two steps back.
  if (history.state?.country) history.go(-2)
  else if (isAppScreen(history.state)) history.back()
  else showHome()
}
function goStart() {
  walkingHome = false
  showHome()
  if (!isAppScreen(history.state)) return
  walkingHome = true
  history.back()
}
function leaveResults() {
  goStart()
}
function onPop() {
  if (walkingHome) {
    continueHomeWalk()
    return
  }
  game.quit()
  showCollection.value = Boolean(history.state?.collection)
  showContinents.value = Boolean(history.state?.continents)
  showAbout.value = Boolean(history.state?.about)
  aboutIntro.value = Boolean(history.state?.about && history.state?.intro)
  pickingPlayers.value = Boolean(history.state?.playersPick || history.state?.opponentPick)
  pickingOpponent.value = Boolean(history.state?.opponentPick)
  playerCount.value = history.state?.count === 3 || history.state?.count === 4 ? history.state.count : 2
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
  if (history.state?.playing || history.state?.collection || history.state?.continents || history.state?.about || history.state?.lengthPick || history.state?.playersPick || history.state?.opponentPick) history.replaceState(null, '')
  window.addEventListener('popstate', onPop)
})
onBeforeUnmount(() => window.removeEventListener('popstate', onPop))
</script>

<template>
  <AboutScreen v-if="showAbout" :intro="aboutIntro" @home="goHome" @skip="finishAbout" />
  <WelcomeScreen v-else-if="!profile" @done="saveWelcome" />
  <CollectionScreen
    v-else-if="showCollection"
    :theme="collectionTheme"
    :continent="collectionContinent"
    @home="goHome"
    @pick="openContinentCollection"
  />
  <OpponentScreen
    v-else-if="pickingOpponent && pending && !game.session"
    :saved="opponents"
    :opponents="playerCount - 1"
    @home="goHome"
    @start="goStart"
    @done="startMatch"
    @reset="resetOpponents"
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
  <HomeScreen v-else-if="!game.session" :profile="profile!" @start="start" @collection="openCollection" @continents="openContinents" @rename="saveWelcome" @about="() => openAbout()" />
  <ResultScreen v-else-if="game.session.phase === 'finished'" @home="leaveResults" @start="goStart" />
  <QuestionScreen v-else @quit="goHome" />
  <UpdateBanner :allowed="updateBannerAllowed" />
</template>
