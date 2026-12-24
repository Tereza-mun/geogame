import { createRandom, shuffle, type Random } from './random'
import { countriesOn } from './continents'
import type { Continent, Country, Mode, Question, QuestionType } from './types'

export const QUESTIONS_PER_ROUND = 10
const MIX_TYPES: QuestionType[] = ['flag', 'capital', 'map']
const CONTINENT_TYPES: QuestionType[] = ['flag', 'capital', 'map', 'currency']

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
  return true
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

function createQuestion(target: Country, type: QuestionType, countries: Country[], random: Random): Question {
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

export function createRound(
  mode: Mode,
  seed: string,
  countries: Country[],
  count = QUESTIONS_PER_ROUND,
  continent?: Continent,
): Question[] {
  const pool = continent ? countriesOn(countries, continent) : countries
  // A continent can have fewer countries than the chosen round length.
  const size = Math.min(count, pool.length)
  const mixedTypes = mode === 'continent' ? CONTINENT_TYPES : mode === 'mix' ? MIX_TYPES : null
  const random = createRandom(continent ? `${mode}:${continent}:${seed}` : `${mode}:${seed}`)
  const types = shuffle(
    Array.from({ length: size }, (_, i) => (mixedTypes ? mixedTypes[i % mixedTypes.length]! : mode)),
    random,
  )
  const remaining = shuffle(pool, random)
  let mapsStillNeeded = types.filter((type) => type === 'map').length
  return types.map((type) => {
    const mapsLeft = remaining.filter((country) => country.map).length
    const index = remaining.findIndex((country) => {
      if (!isEligible(country, type as QuestionType)) return false
      // Keep enough mapped countries for the map questions still to come.
      if (type !== 'map' && country.map && mapsLeft <= mapsStillNeeded) return false
      return true
    })
    if (index < 0) throw new Error(`Not enough countries for "${type}"`)
    const [target] = remaining.splice(index, 1)
    if (type === 'map') mapsStillNeeded--
    return createQuestion(target!, type as QuestionType, pool, random)
  })
}
