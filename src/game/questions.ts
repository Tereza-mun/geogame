import { createRandom, shuffle, type Random } from './random'
import type { Country, Mode, Question, QuestionType } from './types'

export const QUESTIONS_PER_ROUND = 10
const TYPES: QuestionType[] = ['flag', 'capital', 'map']

/** Flags too alike to be offered in the same question. */
const LOOKALIKE_FLAGS = [
  ['td', 'ro'],
  ['id', 'mc', 'pl'],
  ['nl', 'lu'],
]

export function isEligible(country: Country, type: QuestionType): boolean {
  if (type === 'map') return country.map
  // Skip giveaways such as Singapur, whose capital is also Singapur.
  if (type === 'capital') return country.capital !== null && country.capital !== country.name
  return true
}

function clashes(a: Country, b: Country, type: QuestionType): boolean {
  if (a.code === b.code) return true
  return type === 'flag' && LOOKALIKE_FLAGS.some((g) => g.includes(a.code) && g.includes(b.code))
}

/** Two neighbours from the same part of the world, one from the wider region. */
function pickWrongCountries(target: Country, pool: Country[], type: QuestionType, random: Random): Country[] {
  const candidates = shuffle(pool.filter((c) => !clashes(target, c, type)), random)
  const near = candidates.filter((c) => c.subregion === target.subregion).slice(0, 2)
  const rest = candidates.filter((c) => !near.includes(c))
  const sameRegion = rest.filter((c) => c.region === target.region)
  const elsewhere = rest.filter((c) => c.region !== target.region)
  return [...near, ...sameRegion, ...elsewhere].slice(0, 3)
}

function createQuestion(target: Country, type: QuestionType, countries: Country[], random: Random): Question {
  const pool = countries.filter((c) => isEligible(c, type))
  const label = (c: Country) => (type === 'capital' ? c.capital! : c.name)
  const options = shuffle([target, ...pickWrongCountries(target, pool, type, random)], random)
  return {
    type,
    countryCode: target.code,
    countryName: target.name,
    options: options.map(label),
    correctIndex: options.indexOf(target),
    image: type === 'map' ? `/maps/${target.code}.svg` : `/flags/${target.flag}`,
  }
}

export function createRound(mode: Mode, seed: string, countries: Country[], count = QUESTIONS_PER_ROUND): Question[] {
  const random = createRandom(`${mode}:${seed}`)
  const types = shuffle(
    Array.from({ length: count }, (_, i) => (mode === 'mix' ? TYPES[i % TYPES.length]! : mode)),
    random,
  )
  const remaining = shuffle(countries, random)
  return types.map((type) => {
    const index = remaining.findIndex((c) => isEligible(c, type))
    if (index < 0) throw new Error(`Not enough countries for "${type}"`)
    const [target] = remaining.splice(index, 1)
    return createQuestion(target!, type, countries, random)
  })
}
