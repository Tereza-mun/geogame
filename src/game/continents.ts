import type { Continent, Country } from './types'

export const CONTINENTS: { id: Continent; name: string }[] = [
  { id: 'Europe', name: 'Evropa' },
  { id: 'Asia', name: 'Asie' },
  { id: 'Africa', name: 'Afrika' },
  { id: 'Americas', name: 'Amerika' },
  { id: 'Oceania', name: 'Austrálie a Oceánie' },
]

export function isContinent(value: unknown): value is Continent {
  return CONTINENTS.some((continent) => continent.id === value)
}

export function continentName(id: Continent) {
  return CONTINENTS.find((continent) => continent.id === id)?.name ?? id
}

export function countriesOn(countries: Country[], continent: Continent) {
  return countries.filter((country) => country.region === continent)
}
