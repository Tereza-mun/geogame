import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import data from '../data/countries.json'
import { createRound } from '../game/questions'
import { createSeed } from '../game/random'
import { createSession, mistakesOf, nextQuestion, scoreOf, submitAnswer } from '../game/session'
import type { Country, Mode, Player, Question, Session } from '../game/types'
import { loadBestScores, saveBestScores } from '../lib/bestScores'
import { preloadImage } from '../lib/preload'

const countries: Country[] = data
const ME: Player = { id: 'me', name: 'Já' }

export const useGameStore = defineStore('game', () => {
  const session = shallowRef<Session | null>(null)
  const best = ref(loadBestScores())
  const isNewBest = ref(false)
  /** Rounds made in advance, so their first image is ready before the player taps. */
  const prepared = new Map<Mode, { seed: string; questions: Question[] }>()

  const question = computed(() => session.value?.questions[session.value.current] ?? null)
  const answer = computed(() => session.value?.answers[ME.id]?.[session.value.current] ?? null)
  const score = computed(() => (session.value ? scoreOf(session.value, ME.id) : 0))
  const mistakes = computed(() => (session.value ? mistakesOf(session.value, ME.id) : []))

  function prepare(mode: Mode) {
    let round = prepared.get(mode)
    if (!round) {
      const seed = createSeed()
      round = { seed, questions: createRound(mode, seed, countries) }
      prepared.set(mode, round)
    }
    preloadImage(round.questions[0]?.image)
    return round
  }

  function preloadUpcoming() {
    if (!session.value) return
    const { questions, current } = session.value
    preloadImage(questions[current + 1]?.image)
    preloadImage(questions[current + 2]?.image)
  }

  function start(mode: Mode) {
    const round = prepare(mode)
    prepared.delete(mode)
    isNewBest.value = false
    session.value = createSession({ ...round, mode, players: [ME] })
    preloadUpcoming()
  }

  function choose(option: number) {
    if (session.value) session.value = submitAnswer(session.value, ME.id, option)
  }

  function next() {
    if (!session.value) return
    session.value = nextQuestion(session.value)
    if (session.value.phase === 'finished') recordScore(session.value.mode)
    else preloadUpcoming()
  }

  function recordScore(mode: Mode) {
    const previous = best.value[mode]
    if (score.value <= (previous ?? 0)) return
    isNewBest.value = previous !== undefined // a first game isn't a "new record" yet
    best.value = { ...best.value, [mode]: score.value }
    saveBestScores(best.value)
  }

  function quit() {
    session.value = null
  }

  return { session, best, isNewBest, question, answer, score, mistakes, prepare, start, choose, next, quit }
})
