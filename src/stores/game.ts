import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import data from '../data/countries.json'
import { collectedCount, continentTotals, isCollected, loadCollection, neededNow, recordCorrect, saveCollection, setNeeded, skillTotals, type Collection } from '../game/collection'
import { createRound, isCorrectAnswer } from '../game/questions'
import { createSeed } from '../game/random'
import { createSession, mistakesOf, nextQuestion, ownerOf, questionsFor, scoreOf, submitAnswer } from '../game/session'
import type { Continent, Country, Mode, Player, Question, Session } from '../game/types'
import type { Profile } from '../lib/profile'
import { bestOf, loadBestScores, saveBestScores, withBest } from '../lib/bestScores'
import { preloadImage } from '../lib/preload'
import { loadRecent, recentFor, recentKey, rememberRound, saveRecent } from '../lib/recentRounds'
import { loadRoundLength, saveRoundLength, type RoundLength } from '../lib/roundLength'
import { loadMatchStats, saveMatchStats, withMatch } from '../lib/matchStats'
import { loadChampionCelebrated, loadLevel, loadLevelLater, neededFor, nextLevel, saveChampionCelebrated, saveLevel, saveLevelLater, type PlayerLevel } from '../lib/level'

const countries: Country[] = data
const ME = 'me'
export const DUO_QUESTIONS = 10

export function questionsPerPlayer(playerCount: number) {
  if (playerCount >= 4) return 5
  if (playerCount === 3) return 7
  return DUO_QUESTIONS
}

function opponentId(index: number) {
  return index === 0 ? 'opponent' : `opponent-${index + 1}`
}

export const useGameStore = defineStore('game', () => {
  const session = shallowRef<Session | null>(null)
  const best = ref(loadBestScores())
  const isNewBest = ref(false)
  const length = ref<RoundLength>(loadRoundLength())
  const duo = ref(false)
  const players = ref<Player[]>([{ id: ME, name: 'Já' }])
  const collection = ref<Collection>(loadCollection())
  const recent = ref(loadRecent())
  const matches = ref(loadMatchStats())
  const level = ref<PlayerLevel>(loadLevel())
  const championCelebrated = ref(loadChampionCelebrated())
  const levelLater = ref<PlayerLevel | null>(loadLevelLater())
  setNeeded(neededFor(level.value))
  /** Countries that became fully collected during the round that just finished. */
  const newlyCollected = ref<Country[]>([])
  /** True only for the round that finished every homepage collection. */
  const justCompletedCollection = ref(false)
  let collectionWasComplete = false
  /** Rounds made in advance, so their first image is ready before the player taps. */
  const prepared = new Map<string, { seed: string; questions: Question[] }>()

  const question = computed(() => session.value?.questions[session.value.current] ?? null)
  const currentPlayer = computed(() => {
    if (!session.value) return players.value[0] ?? null
    const id = ownerOf(session.value)
    return session.value.players.find((player) => player.id === id) ?? null
  })
  const answer = computed(() => {
    if (!session.value || !currentPlayer.value) return null
    return session.value.answers[currentPlayer.value.id]?.[session.value.current] ?? null
  })
  const score = computed(() => (session.value ? scoreOf(session.value, ME) : 0))
  const mistakes = computed(() => (session.value ? mistakesOf(session.value, ME) : []))
  const playerTurn = computed(() => {
    if (!session.value || !currentPlayer.value) return { number: 1, total: 1 }
    const id = currentPlayer.value.id
    return {
      number: session.value.owners.slice(0, session.value.current + 1).filter((owner) => owner === id).length,
      total: questionsFor(session.value, id),
    }
  })
  const collected = computed(() => collectedCount(collection.value, countries))
  const flags = computed(() => skillTotals(collection.value, countries, 'flag'))
  const maps = computed(() => skillTotals(collection.value, countries, 'map'))
  const capitals = computed(() => skillTotals(collection.value, countries, 'capital'))
  const currencies = computed(() => skillTotals(collection.value, countries, 'currency'))
  const languages = computed(() => skillTotals(collection.value, countries, 'language'))
  const neighbors = computed(() => skillTotals(collection.value, countries, 'neighbors'))
  const continents = computed(() => continentTotals(collection.value, countries))
  const collectionComplete = computed(() => collected.value === countries.length)
  const collectionsComplete = computed(() =>
    [flags.value, maps.value, capitals.value, currencies.value, languages.value, neighbors.value, continents.value].every((item) => item.needed > 0 && item.done === item.needed),
  )
  const needed = computed(() => neededNow())
  const levelUp = computed(() => collectionsComplete.value && nextLevel(level.value) !== null)
  const levelOffer = computed(() => levelUp.value && levelLater.value !== nextLevel(level.value))
  const championWin = computed(() => collectionsComplete.value && level.value === 3 && !championCelebrated.value)

  function setLength(next: RoundLength) {
    length.value = next
    saveRoundLength(next)
    prepared.clear()
  }

  function roundId(mode: Mode, continent?: Continent, count = length.value) {
    return continent ? `continent:${continent}:${count}` : `${mode}:${count}`
  }

  function makeRound(mode: Mode, continent: Continent | undefined, count: number, salt: string, avoid: readonly string[] = []) {
    const seed = createSeed() + salt
    return {
      seed,
      questions: createRound(mode, seed, countries, count, continent, [...recentFor(recent.value, recentKey(mode, continent)), avoid]),
    }
  }

  function prepare(mode: Mode, continent?: Continent) {
    const id = roundId(mode, continent)
    let round = prepared.get(id)
    if (!round) {
      round = makeRound(mode, continent, length.value, '')
      prepared.set(id, round)
    }
    preloadQuestion(round.questions[0])
    return round
  }

  function setPlayers(host: Profile, opponents: Profile[] = []) {
    duo.value = opponents.length > 0
    players.value = [
      { id: ME, name: host.name, avatar: host.avatar },
      ...opponents.map((opponent, index) => ({ id: opponentId(index), name: opponent.name, avatar: opponent.avatar })),
    ]
  }

  function preloadQuestion(question: Question | undefined) {
    preloadImage(question?.image)
    if (question?.type !== 'neighbors') return
    preloadImage(`/neighbors/blind/${question.countryCode}.svg`)
    preloadImage(`/neighbors/${question.countryCode}.svg`)
  }

  function preloadUpcoming() {
    if (!session.value) return
    const { questions, current } = session.value
    preloadQuestion(questions[current + 1])
    preloadQuestion(questions[current + 2])
  }

  function start(mode: Mode, continent?: Continent) {
    const roster = players.value
    const count = duo.value ? questionsPerPlayer(roster.length) : length.value
    const first = duo.value ? makeRound(mode, continent, count, 'a') : prepare(mode, continent)
    if (!duo.value) prepared.delete(roundId(mode, continent))
    const used = first.questions.map((question) => question.countryCode)
    const rounds = duo.value
      ? [
          first,
          ...roster.slice(1).map((_, index) => {
            const round = makeRound(mode, continent, count, String.fromCharCode(98 + index), used)
            used.push(...round.questions.map((question) => question.countryCode))
            return round
          }),
        ]
      : [first]
    const paired = Math.min(...rounds.map((round) => round.questions.length))
    const questions = duo.value
      ? Array.from({ length: paired }, (_, index) => rounds.map((round) => round.questions[index]!)).flat()
      : first.questions
    const owners = duo.value
      ? Array.from({ length: paired }, () => roster.map((player) => player.id)).flat()
      : questions.map(() => ME)
    recent.value = rememberRound(
      recent.value,
      recentKey(mode, continent),
      questions.map((question) => question.countryCode),
    )
    saveRecent(recent.value)
    isNewBest.value = false
    newlyCollected.value = []
    justCompletedCollection.value = false
    collectionWasComplete = collectionsComplete.value
    session.value = createSession({
      seed: first.seed,
      questions,
      owners,
      mode,
      continent,
      players: players.value,
    })
    preloadUpcoming()
  }

  function choose(option: number) {
    if (!session.value || !currentPlayer.value) return
    const before = session.value
    session.value = submitAnswer(before, currentPlayer.value.id, option)
    if (session.value === before || session.value.phase !== 'reveal') return
    // Multiplayer answers stay in the match score and do not fill the collection.
    if (duo.value) return
    const current = session.value.questions[session.value.current]!
    if (!isCorrectAnswer(current, option)) return
    const country = countries.find((c) => c.code === current.countryCode)
    const wasCollected = country ? isCollected(collection.value, country) : false
    collection.value = recordCorrect(collection.value, current.countryCode, current.type)
    saveCollection(collection.value)
    // Neighbour and language answers fill their own collections. Country completion stays on the other skills.
    if (current.type !== 'neighbors' && current.type !== 'language' && country && !wasCollected && isCollected(collection.value, country)) {
      newlyCollected.value = [...newlyCollected.value, country]
    }
    if (!collectionWasComplete && collectionsComplete.value) justCompletedCollection.value = true
  }

  function advanceLevel() {
    const upcoming = nextLevel(level.value)
    if (!upcoming || !collectionsComplete.value) return
    level.value = upcoming
    saveLevel(upcoming)
    setNeeded(neededFor(upcoming))
    collection.value = {}
    saveCollection(collection.value)
    justCompletedCollection.value = false
    levelLater.value = null
    saveLevelLater(null)
  }

  function postponeLevelUp() {
    const upcoming = nextLevel(level.value)
    if (!upcoming || !levelUp.value) return
    levelLater.value = upcoming
    saveLevelLater(upcoming)
  }

  function markChampionCelebrated() {
    if (!championWin.value) return
    championCelebrated.value = true
    saveChampionCelebrated()
  }

  function next() {
    if (!session.value) return
    session.value = nextQuestion(session.value)
    if (session.value.phase === 'finished') {
      if (duo.value) recordMatch()
      else recordScore(session.value.mode, length.value, session.value.continent)
    } else preloadUpcoming()
  }

  function recordScore(mode: Mode, roundLength: RoundLength, continent?: Continent) {
    const previous = bestOf(best.value, mode, roundLength, continent)
    if (score.value <= (previous ?? 0)) return
    isNewBest.value = previous !== undefined // a first game isn't a "new record" yet
    best.value = withBest(best.value, mode, roundLength, score.value, continent)
    saveBestScores(best.value)
  }

  function recordMatch() {
    if (!session.value) return
    const others = session.value.players.filter((player) => player.id !== ME).map((player) => scoreOf(session.value!, player.id))
    matches.value = withMatch(matches.value, scoreOf(session.value, ME), others)
    saveMatchStats(matches.value)
  }

  function bestFor(mode: Mode, continent?: Continent) {
    return bestOf(best.value, mode, length.value, continent)
  }

  function quit() {
    session.value = null
  }

  return {
    session, best, isNewBest, length, duo, players, collection, matches, level, needed, newlyCollected, justCompletedCollection, collected, flags, maps, capitals, currencies, languages, neighbors, continents, collectionComplete, collectionsComplete, levelUp, levelOffer, championWin, countries,
    question, answer, score, mistakes, currentPlayer, playerTurn,
    setLength, setPlayers, prepare, start, choose, next, bestFor, quit, advanceLevel, postponeLevelUp, markChampionCelebrated,
  }
})
