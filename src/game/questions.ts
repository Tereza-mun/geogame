import { createRandom, shuffle, type Random } from './random'
import { countriesOn } from './continents'
import type { Continent, Country, Mode, Question, QuestionType } from './types'

export const QUESTIONS_PER_ROUND = 10
const MIX_TYPES: QuestionType[] = ['flag', 'capital', 'map', 'currency']
const CONTINENT_TYPES: QuestionType[] = ['flag', 'capital', 'map', 'currency']
const OCEANIA_TYPES: QuestionType[] = ['flag', 'capital', 'map']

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
  return country.name
}

/** Shorter label so the neighbour header and answer buttons stay readable. */
export function neighborLabel(country: Country) {
  return country.code === 'cd' ? 'DR Kongo' : country.name
}

/** Two neighbours from the same part of the world, one from the wider region. */
function pickWrongCountries(target: Country, pool: Country[], type: QuestionType, random: Random): Country[] {
  const candidates = shuffle(
    pool.filter((c) => !clashes(target, c, type) && answerLabel(c, type) !== answerLabel(target, type)),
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

export function createRound(
  mode: Mode,
  seed: string,
  countries: Country[],
  count = QUESTIONS_PER_ROUND,
  continent?: Continent,
  recent: readonly (readonly string[])[] = [],
): Question[] {
  const pool = continent ? countriesOn(countries, continent) : countries
  // A continent can have fewer countries than the chosen round length.
  const size = Math.min(count, pool.length)
  // Oceania has only two familiar currencies, both the dollar, so that round stays flag, capital and map.
  const mixedTypes =
    mode === 'continent' ? (continent === 'Oceania' ? OCEANIA_TYPES : CONTINENT_TYPES) : mode === 'mix' ? MIX_TYPES : null
  const random = createRandom(continent ? `${mode}:${continent}:${seed}` : `${mode}:${seed}`)
  const types = shuffle(
    Array.from({ length: size }, (_, i) => (mixedTypes ? mixedTypes[i % mixedTypes.length]! : mode)),
    random,
  )
  const remaining = preferUnseen(shuffle(pool, random), recent)
  const stillNeeded = {
    map: types.filter((type) => type === 'map').length,
    capital: types.filter((type) => type === 'capital').length,
    currency: types.filter((type) => type === 'currency').length,
  }
  return types.map((type) => {
    const index = remaining.findIndex((country) => {
      if (!isEligible(country, type as QuestionType)) return false
      // Keep enough countries for the scarcer questions still to come.
      return (['map', 'capital', 'currency'] as const).every((skill) => {
        const left = remaining.filter((item) => isEligible(item, skill)).length
        const after = left - (isEligible(country, skill) ? 1 : 0)
        const need = stillNeeded[skill] - (skill === type ? 1 : 0)
        return after >= need
      })
    })
    if (index < 0) throw new Error(`Not enough countries for "${type}"`)
    const [target] = remaining.splice(index, 1)
    if (type === 'map' || type === 'capital' || type === 'currency') stillNeeded[type]--
    return createQuestion(target!, type as QuestionType, pool, random)
  })
}
