import { createRandom, shuffle, type Random } from './random'
import { countriesOn } from './continents'
import type { Continent, Country, Mode, Question, QuestionType } from './types'

export const QUESTIONS_PER_ROUND = 10
const MIX_TYPES: QuestionType[] = ['flag', 'capital', 'map', 'currency', 'language', 'neighbors']
const CONTINENT_TYPES: QuestionType[] = ['flag', 'capital', 'map', 'currency', 'language']
const OCEANIA_TYPES: QuestionType[] = ['flag', 'capital', 'map', 'language']

/** Flags too alike to be offered in the same question. */
const LOOKALIKE_FLAGS = [
  ['td', 'ro'],
  ['id', 'mc', 'pl'],
  ['nl', 'lu'],
]

export function isEligible(country: Country, type: QuestionType): boolean {
  if (type === 'map') return country.map
  if (type === 'capital') return country.capital !== null
  if (type === 'currency') return country.currency.length > 0
  if (type === 'language') return country.language.length > 0
  if (type === 'neighbors') return country.neighbors.length > 0
  return true
}

export function isCorrectAnswer(question: Question, answer: number) {
  return question.type === 'neighbors' ? answer === question.correctMask : answer === question.correctIndex
}

export function correctAnswerText(question: Question) {
  if (question.type !== 'neighbors') return question.options[question.correctIndex] ?? ''
  return question.options.filter((_, index) => ((question.correctMask ?? 0) & (1 << index)) !== 0).join(', ')
}

export function givenAnswerText(question: Question, answer: number) {
  if (question.type !== 'neighbors') return question.options[answer] ?? ''
  const picked = question.options.filter((_, index) => (answer & (1 << index)) !== 0)
  return picked.length ? picked.join(', ') : 'Žádná'
}

function clashes(a: Country, b: Country, type: QuestionType): boolean {
  if (a.code === b.code) return true
  return type === 'flag' && LOOKALIKE_FLAGS.some((g) => g.includes(a.code) && g.includes(b.code))
}

function answerLabel(country: Country, type: QuestionType) {
  if (type === 'capital') return country.capital!
  if (type === 'currency') return country.currency
  if (type === 'language') return country.language
  return country.name
}

/** Shorter label so the neighbour header and answer buttons stay readable. */
export function neighborLabel(country: Country) {
  return country.code === 'cd' ? 'DR Kongo' : country.name
}

/** Two neighbours from the same part of the world, one from the wider region. */
function pickWrongCountries(target: Country, pool: Country[], type: QuestionType, random: Random): Country[] {
  const candidates = shuffle(
    pool.filter((c) => !clashes(target, c, type) && answerLabel(c, type) !== answerLabel(target, type) && (type !== 'language' || !target.languages.includes(answerLabel(c, type)))),
    random,
  )
  // Shared currencies, such as the euro, must not appear twice in one question.
  const unique: Country[] = []
  const seen = new Set<string>()
  for (const country of candidates) {
    const label = answerLabel(country, type)
    if (seen.has(label)) continue
    seen.add(label)
    unique.push(country)
  }
  const near = unique.filter((c) => c.subregion === target.subregion).slice(0, 2)
  const rest = unique.filter((c) => !near.includes(c))
  const sameRegion = rest.filter((c) => c.region === target.region)
  const elsewhere = rest.filter((c) => c.region !== target.region)
  return [...near, ...sameRegion, ...elsewhere].slice(0, 3)
}

function createNeighborQuestion(target: Country, countries: Country[], random: Random): Question {
  const neighbors = shuffle(
    countries.filter((country) => target.neighbors.includes(country.code)),
    random,
  )
  // One shown neighbour would make this the same single-answer tap as the flag quiz.
  // Countries with only one neighbour still have to use that one.
  const maxCorrect = Math.min(3, neighbors.length)
  const minCorrect = Math.min(2, maxCorrect)
  const correctCount = minCorrect + Math.floor(random() * (maxCorrect - minCorrect + 1))
  const correct = neighbors.slice(0, correctCount)
  const others = shuffle(
    countries.filter((country) => country.code !== target.code && !target.neighbors.includes(country.code)),
    random,
  )
  const near = others.filter((country) => country.subregion === target.subregion)
  const sameRegion = others.filter((country) => country.region === target.region && country.subregion !== target.subregion)
  const elsewhere = others.filter((country) => country.region !== target.region)
  const wrong = [...near, ...sameRegion, ...elsewhere].slice(0, 4 - correct.length)
  const options = shuffle([...correct, ...wrong], random)
  const correctMask = options.reduce((mask, country, index) => (target.neighbors.includes(country.code) ? mask | (1 << index) : mask), 0)
  return {
    type: 'neighbors',
    countryCode: target.code,
    countryName: neighborLabel(target),
    options: options.map((country) => neighborLabel(country)),
    correctIndex: options.findIndex((country) => target.neighbors.includes(country.code)),
    correctMask,
    image: `/flags/${target.flag}`,
  }
}

function createQuestion(target: Country, type: QuestionType, countries: Country[], random: Random): Question {
  if (type === 'neighbors') return createNeighborQuestion(target, countries, random)
  const pool = countries.filter((c) => isEligible(c, type))
  const options = shuffle([target, ...pickWrongCountries(target, pool, type, random)], random)
  return {
    type,
    countryCode: target.code,
    countryName: target.name,
    options: options.map((country) => answerLabel(country, type)),
    correctIndex: options.indexOf(target),
    image: type === 'map' ? `/maps/${target.code}.svg` : `/flags/${target.flag}`,
  }
}

/** Countries seen in the latest rounds come last, so a new round prefers the others. */
function preferUnseen(countries: Country[], recent: readonly (readonly string[])[]): Country[] {
  if (!recent.length) return countries
  const seenAt = new Map<string, number>()
  recent.forEach((round, index) => {
    for (const code of round) seenAt.set(code, index + 1)
  })
  return countries
    .map((country, index) => ({ country, index, seen: seenAt.get(country.code) ?? 0 }))
    .sort((a, b) => a.seen - b.seen || a.index - b.index)
    .map((item) => item.country)
}

function continentQuestionCount(pool: Country[], types: QuestionType[]) {
  return types.reduce((total, type) => total + pool.filter((country) => isEligible(country, type)).length, 0)
}

/** True when each remaining question can still take a different unused country. */
function canCover(types: QuestionType[], countries: Country[]): boolean {
  const taken = countries.map(() => -1)
  const place = (typeIndex: number, seen: boolean[]): boolean => {
    for (let index = 0; index < countries.length; index++) {
      if (seen[index] || !isEligible(countries[index]!, types[typeIndex]!)) continue
      seen[index] = true
      const owner = taken[index]!
      if (owner === -1 || place(owner, seen)) {
        taken[index] = typeIndex
        return true
      }
    }
    return false
  }
  return types.every((_, typeIndex) => place(typeIndex, countries.map(() => false)))
}

/** Spread the round across the mixed themes, without asking one theme more often than it has countries. */
function planContinentTypes(count: number, types: QuestionType[], pool: Country[], random: Random): QuestionType[] {
  const left = new Map(types.map((type) => [type, pool.filter((country) => isEligible(country, type)).length]))
  const plan: QuestionType[] = []
  let cursor = 0
  while (plan.length < count) {
    const type = types[cursor % types.length]!
    cursor++
    if ((left.get(type) ?? 0) <= 0) {
      if (types.every((item) => (left.get(item) ?? 0) <= 0)) break
      continue
    }
    plan.push(type)
    left.set(type, left.get(type)! - 1)
  }
  return shuffle(plan, random)
}

function createContinentRound(pool: Country[], countries: Country[], continent: Continent, seed: string, count: number, recent: readonly (readonly string[])[]): Question[] {
  // Oceania has only two familiar currencies, both the dollar, so that round skips currencies.
  // Language options can come from outside the continent, because some continents share only a few languages.
  const types = continent === 'Oceania' ? OCEANIA_TYPES : CONTINENT_TYPES
  const random = createRandom(`continent:${continent}:${seed}`)
  const size = Math.min(count, continentQuestionCount(pool, types))
  const plan = planContinentTypes(size, types, pool, random)
  const used = new Set<string>()
  const times = new Map<string, number>()
  let previous = ''
  const round = plan.map((type, index) => {
    const future = plan.slice(index + 1)
    const candidates = pool.filter((country) => isEligible(country, type) && !used.has(`${country.code}:${type}`))
    const ordered = preferUnseen(shuffle(candidates, random), recent)
      .slice()
      .sort((a, b) => {
        const byUse = (times.get(a.code) ?? 0) - (times.get(b.code) ?? 0)
        if (byUse) return byUse
        return Number(a.code === previous) - Number(b.code === previous)
      })
    const unused = ordered.filter((country) => !times.has(country.code))
    const free = pool.filter((country) => !times.has(country.code))
    // Prefer an unused country that still leaves the rest of the round fillable without a repeat.
    const kept = unused.find((country) => canCover(future, free.filter((item) => item.code !== country.code)))
    const target = kept ?? unused[0] ?? ordered.find((country) => times.has(country.code))
    if (!target) throw new Error(`Not enough countries for "${type}"`)
    used.add(`${target.code}:${type}`)
    times.set(target.code, (times.get(target.code) ?? 0) + 1)
    previous = target.code
    return createQuestion(target, type, type === 'language' ? countries : pool, random)
  })
  return separateRepeats(round)
}

/** Move a repeated country away from the question just before it, when another slot can take it. */
function separateRepeats(round: Question[]) {
  const separated = [...round]
  for (let index = 1; index < separated.length; index++) {
    if (separated[index]!.countryCode !== separated[index - 1]!.countryCode) continue
    const swapAt = separated.findIndex((question, other) => {
      if (other === index || other === index - 1) return false
      const before = separated[other - 1]
      const after = separated[other + 1]
      return question.countryCode !== separated[index - 1]!.countryCode && before?.countryCode !== separated[index]!.countryCode && after?.countryCode !== separated[index]!.countryCode
    })
    if (swapAt < 0) continue
    const current = separated[index]!
    separated[index] = separated[swapAt]!
    separated[swapAt] = current
  }
  return separated
}

export function createRound(
  mode: Mode,
  seed: string,
  countries: Country[],
  count = QUESTIONS_PER_ROUND,
  continent?: Continent,
  recent: readonly (readonly string[])[] = [],
): Question[] {
  const pool = continent ? countriesOn(countries, continent) : countries
  if (continent) return createContinentRound(pool, countries, continent, seed, count, recent)
  const mixedTypes = mode === 'mix' ? MIX_TYPES : null
  const random = createRandom(`${mode}:${seed}`)
  const types = shuffle(
    Array.from({ length: count }, (_, i) => (mixedTypes ? mixedTypes[i % mixedTypes.length]! : mode)),
    random,
  )
  const remaining = preferUnseen(shuffle(pool, random), recent)
  const stillNeeded = {
    map: types.filter((type) => type === 'map').length,
    capital: types.filter((type) => type === 'capital').length,
    currency: types.filter((type) => type === 'currency').length,
    language: types.filter((type) => type === 'language').length,
    neighbors: types.filter((type) => type === 'neighbors').length,
  }
  return types.map((type) => {
    const index = remaining.findIndex((country) => {
      if (!isEligible(country, type as QuestionType)) return false
      // Keep enough countries for the scarcer questions still to come.
      return (['map', 'capital', 'currency', 'language', 'neighbors'] as const).every((skill) => {
        const left = remaining.filter((item) => isEligible(item, skill)).length
        const after = left - (isEligible(country, skill) ? 1 : 0)
        const need = stillNeeded[skill] - (skill === type ? 1 : 0)
        return after >= need
      })
    })
    if (index < 0) throw new Error(`Not enough countries for "${type}"`)
    const [target] = remaining.splice(index, 1)
    if (type === 'map' || type === 'capital' || type === 'currency' || type === 'language' || type === 'neighbors') stillNeeded[type]--
    return createQuestion(target!, type as QuestionType, pool, random)
  })
}
