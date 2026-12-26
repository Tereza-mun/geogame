import { CONTINENTS } from './continents'
import type { Continent, QuestionType } from './types'

type Collectible = { code: string; name: string; capital: string | null; currency: string; language?: string; map: boolean; region: string; neighbors?: string[] }
type ThemeCountry = { name: string; capital: string | null; currency: string; language?: string; map: boolean; neighbors?: string[] }

/** One correct answer is enough on the first level. Higher levels ask for more. */
export const NEEDED = 1

let needed = NEEDED

export function setNeeded(count: number) {
  needed = count
}

export function neededNow() {
  return needed
}

export const SKILLS: QuestionType[] = ['flag', 'capital', 'map', 'currency']

export type CollectionTheme = 'countries' | 'flag' | 'capital' | 'currency' | 'language' | 'continent' | 'neighbors'

export function isCollectionTheme(value: unknown): value is CollectionTheme {
  return value === 'countries' || value === 'flag' || value === 'capital' || value === 'currency' || value === 'language' || value === 'continent' || value === 'neighbors'
}

/** Countries the language quiz asks about. */
export function hasLanguage(country: { language?: string }) {
  return Boolean(country.language)
}

/** Countries the neighbour quiz asks about. Islands and Sri Lanka stay out. */
export function hasNeighbors(country: { neighbors?: string[] }) {
  return (country.neighbors?.length ?? 0) > 0
}

/**
 * Correct answers per country, for each skill. Plain JSON, stored on the phone.
 * A wrong answer doesn't remove progress: once a country is known, it stays known.
 */
export type Collection = Record<string, Partial<Record<QuestionType, number>>>

export function loadCollection(): Collection {
  try {
    return JSON.parse(localStorage.getItem('zemekviz:collection') ?? '{}') ?? {}
  } catch {
    return {}
  }
}

export function saveCollection(collection: Collection) {
  try {
    localStorage.setItem('zemekviz:collection', JSON.stringify(collection))
  } catch {
    // Storage can be unavailable; the game still works without saving.
  }
}

export function recordCorrect(collection: Collection, code: string, skill: QuestionType): Collection {
  const country = collection[code] ?? {}
  return { ...collection, [code]: { ...country, [skill]: (country[skill] ?? 0) + 1 } }
}

export function skillCount(collection: Collection, code: string, skill: QuestionType) {
  return collection[code]?.[skill] ?? 0
}

/** A skill is known once it has been answered correctly the current number of times. */
export function isKnown(collection: Collection, code: string, skill: QuestionType): boolean {
  return skillCount(collection, code, skill) >= needed
}

/**
 * Skills that can be asked about this country.
 * Tiny countries without a map skip maps. A country without a capital skips capitals.
 * A country left out of the currency quiz skips currencies.
 */
export function skillsFor(country: { name: string; capital: string | null; currency: string; map: boolean }): QuestionType[] {
  const skills: QuestionType[] = ['flag']
  if (country.capital) skills.push('capital')
  if (country.map) skills.push('map')
  if (country.currency) skills.push('currency')
  return skills
}

/** Continent progress also counts the language and neighbour questions, when that country has them. */
export function continentSkillsFor(country: { name: string; capital: string | null; currency: string; language?: string; map: boolean; neighbors?: string[] }): QuestionType[] {
  const skills = skillsFor(country)
  if (hasLanguage(country)) skills.push('language')
  if (hasNeighbors(country)) skills.push('neighbors')
  return skills
}

export function continentTopicProgress(
  collection: Collection,
  country: { code: string; name: string; capital: string | null; currency: string; language?: string; map: boolean; neighbors?: string[] },
): { done: number; needed: number } {
  const skills = continentSkillsFor(country)
  return { done: skills.filter((skill) => isKnown(collection, country.code, skill)).length, needed: skills.length }
}

export function isContinentCountryKnown(
  collection: Collection,
  country: { code: string; name: string; capital: string | null; currency: string; language?: string; map: boolean; neighbors?: string[] },
): boolean {
  const progress = continentTopicProgress(collection, country)
  return progress.needed > 0 && progress.done === progress.needed
}

export function knownSkills(collection: Collection, country: { code: string; name: string; capital: string | null; currency: string; map: boolean }): number {
  return skillsFor(country).filter((skill) => isKnown(collection, country.code, skill)).length
}

/** A country is collected once every skill it can be asked about is known. */
export function isCollected(collection: Collection, country: { code: string; name: string; capital: string | null; currency: string; map: boolean }): boolean {
  return knownSkills(collection, country) === skillsFor(country).length
}

export function collectedCount(collection: Collection, countries: { code: string; name: string; capital: string | null; currency: string; map: boolean }[]): number {
  return countries.filter((c) => isCollected(collection, c)).length
}

/** How many topics are finished, out of the topics this country can be asked about. */
export function topicProgress(
  collection: Collection,
  country: { code: string; name: string; capital: string | null; currency: string; map: boolean },
): { done: number; needed: number } {
  return { done: knownSkills(collection, country), needed: skillsFor(country).length }
}

/** Known topics across every country, out of the topics the quiz can ask. */
export function topicTotals(
  collection: Collection,
  countries: { code: string; name: string; capital: string | null; currency: string; map: boolean }[],
): { done: number; needed: number } {
  return countries.reduce(
    (sum, country) => {
      const progress = topicProgress(collection, country)
      return { done: sum.done + progress.done, needed: sum.needed + progress.needed }
    },
    { done: 0, needed: 0 },
  )
}

/** Countries that belong in a collection. Maps, capitals, currencies, languages and neighbours skip countries the quiz never asks. */
export function countriesForTheme<T extends ThemeCountry>(countries: T[], theme: CollectionTheme): T[] {
  if (theme === 'continent') return countries
  if (theme === 'neighbors') return countries.filter(hasNeighbors)
  if (theme === 'language') return countries.filter(hasLanguage)
  const skill = theme === 'countries' ? 'map' : theme
  return countries.filter((country) => skillsFor(country).includes(skill))
}

/** Questions that count for one continent: flags, maps, capitals, kept currencies, languages, and neighbour questions. */
export function continentProgress(
  collection: Collection,
  countries: Collectible[],
  continent: Continent,
): { done: number; needed: number } {
  return countries
    .filter((country) => country.region === continent)
    .reduce(
      (sum, country) => {
        const progress = continentTopicProgress(collection, country)
        return { done: sum.done + progress.done, needed: sum.needed + progress.needed }
      },
      { done: 0, needed: 0 },
    )
}

/** A continent is collected once every question the quiz asks about it is known. */
export function isContinentCollected(collection: Collection, countries: Collectible[], continent: Continent) {
  const progress = continentProgress(collection, countries, continent)
  return progress.needed > 0 && progress.done === progress.needed
}

export function continentTotals(collection: Collection, countries: Collectible[]): { done: number; needed: number } {
  return {
    done: CONTINENTS.filter((continent) => isContinentCollected(collection, countries, continent.id)).length,
    needed: CONTINENTS.length,
  }
}

/** How many countries have this skill, out of the countries the quiz can ask about it. */
export function skillTotals(
  collection: Collection,
  countries: { code: string; name: string; capital: string | null; currency: string; language?: string; map: boolean; neighbors?: string[] }[],
  skill: QuestionType,
): { done: number; needed: number } {
  const eligible = skill === 'neighbors' ? countries.filter(hasNeighbors) : skill === 'language' ? countries.filter(hasLanguage) : countries.filter((country) => skillsFor(country).includes(skill))
  return {
    done: eligible.filter((country) => isKnown(collection, country.code, skill)).length,
    needed: eligible.length,
  }
}
