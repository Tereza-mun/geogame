import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import data from '../data/countries.json'
import { collectedCount, continentTotals, isCollected, loadCollection, recordCorrect, saveCollection, skillTotals, type Collection } from '../game/collection'
import { createRound, isCorrectAnswer } from '../game/questions'
import { createSeed } from '../game/random'
import { createSession, mistakesOf, nextQuestion, scoreOf, submitAnswer } from '../game/session'
import type { Continent, Country, Mode, Player, Question, Session } from '../game/types'
import { bestOf, loadBestScores, saveBestScores, withBest } from '../lib/bestScores'
import { preloadImage } from '../lib/preload'
import { loadRecent, recentFor, recentKey, rememberRound, saveRecent } from '../lib/recentRounds'
import { loadRoundLength, saveRoundLength, type RoundLength } from '../lib/roundLength'

const countries: Country[] = data
const ME: Player = { id: 'me', name: 'Já' }

export const useGameStore = defineStore('game', () => {
  const session = shallowRef<Session | null>(null)
  const best = ref(loadBestScores())
  const isNewBest = ref(false)
  const length = ref<RoundLength>(loadRoundLength())
  const collection = ref<Collection>(loadCollection())
  const recent = ref(loadRecent())
  /** Countries that became fully collected during the round that just finished. */
  const newlyCollected = ref<Country[]>([])
  /** True only for the round that finished the whole collection. */
  const justCompletedCollection = ref(false)
  let collectionWasComplete = false
  /** Rounds made in advance, so their first image is ready before the player taps. */
  const prepared = new Map<string, { seed: string; questions: Question[] }>()

  const question = computed(() => session.value?.questions[session.value.current] ?? null)
  const answer = computed(() => session.value?.answers[ME.id]?.[session.value.current] ?? null)
  const score = computed(() => (session.value ? scoreOf(session.value, ME.id) : 0))
  const mistakes = computed(() => (session.value ? mistakesOf(session.value, ME.id) : []))
  const collected = computed(() => collectedCount(collection.value, countries))
  const flags = computed(() => skillTotals(collection.value, countries, 'flag'))
  const maps = computed(() => skillTotals(collection.value, countries, 'map'))
  const capitals = computed(() => skillTotals(collection.value, countries, 'capital'))
  const currencies = computed(() => skillTotals(collection.value, countries, 'currency'))
  const neighbors = computed(() => skillTotals(collection.value, countries, 'neighbors'))
  const continents = computed(() => continentTotals(collection.value, countries))
  const collectionComplete = computed(() => collected.value === countries.length)

  function setLength(next: RoundLength) {
    length.value = next
    saveRoundLength(next)
    prepared.clear()
  }

  function roundId(mode: Mode, continent?: Continent) {
    return continent ? `continent:${continent}:${length.value}` : `${mode}:${length.value}`
  }

  function prepare(mode: Mode, continent?: Continent) {
    const id = roundId(mode, continent)
    let round = prepared.get(id)
    if (!round) {
      const seed = createSeed()
      round = {
        seed,
        questions: createRound(mode, seed, countries, length.value, continent, recentFor(recent.value, recentKey(mode, continent))),
      }
      prepared.set(id, round)
    }
    preloadQuestion(round.questions[0])
    return round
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
    const round = prepare(mode, continent)
    prepared.delete(roundId(mode, continent))
    recent.value = rememberRound(
      recent.value,
      recentKey(mode, continent),
      round.questions.map((question) => question.countryCode),
    )
    saveRecent(recent.value)
    isNewBest.value = false
    newlyCollected.value = []
    justCompletedCollection.value = false
    collectionWasComplete = collectionComplete.value
    session.value = createSession({ ...round, mode, continent, players: [ME] })
    preloadUpcoming()
  }

  function choose(option: number) {
    if (!session.value) return
    const before = session.value
    session.value = submitAnswer(before, ME.id, option)
    if (session.value === before || session.value.phase !== 'reveal') return
    const current = session.value.questions[session.value.current]!
    if (!isCorrectAnswer(current, option)) return
    const country = countries.find((c) => c.code === current.countryCode)
    const wasCollected = country ? isCollected(collection.value, country) : false
    collection.value = recordCorrect(collection.value, current.countryCode, current.type)
    saveCollection(collection.value)
    // Neighbour answers fill only the neighbour collection. Country and continent progress stay on the other skills.
    if (current.type === 'neighbors') return
    if (country && !wasCollected && isCollected(collection.value, country)) {
      newlyCollected.value = [...newlyCollected.value, country]
    }
    if (!collectionWasComplete && collectionComplete.value) justCompletedCollection.value = true
  }

  function next() {
    if (!session.value) return
    session.value = nextQuestion(session.value)
    if (session.value.phase === 'finished') {
      recordScore(session.value.mode, length.value, session.value.continent)
    } else preloadUpcoming()
  }

  function recordScore(mode: Mode, roundLength: RoundLength, continent?: Continent) {
    const previous = bestOf(best.value, mode, roundLength, continent)
    if (score.value <= (previous ?? 0)) return
    isNewBest.value = previous !== undefined // a first game isn't a "new record" yet
    best.value = withBest(best.value, mode, roundLength, score.value, continent)
    saveBestScores(best.value)
  }

  function bestFor(mode: Mode, continent?: Continent) {
    return bestOf(best.value, mode, length.value, continent)
  }

  function quit() {
    session.value = null
  }

  return {
    session, best, isNewBest, length, collection, newlyCollected, justCompletedCollection, collected, flags, maps, capitals, currencies, neighbors, continents, collectionComplete, countries,
    question, answer, score, mistakes,
    setLength, prepare, start, choose, next, bestFor, quit,
  }
})
