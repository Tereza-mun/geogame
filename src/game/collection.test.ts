import { afterEach, describe, expect, it } from 'vitest'
import { continentProgress, continentTopicProgress, continentTotals, countriesForTheme, isCollected, isContinentCountryKnown, isKnown, recordCorrect, setNeeded, skillTotals, topicProgress, topicTotals } from './collection'
import data from '../data/countries.json'
import type { Country } from './types'

const quizCountries: Country[] = data

describe('collection', () => {
  afterEach(() => setNeeded(1))

  it('counts a topic after one correct answer', () => {
    const cz = { code: 'cz', name: 'Česko', capital: 'Praha', currency: 'česká koruna', map: true }
    let c = {}
    expect(topicProgress(c, cz)).toEqual({ done: 0, needed: 4 })
    c = recordCorrect(c, 'cz', 'flag')
    expect(isKnown(c, 'cz', 'flag')).toBe(true)
    expect(topicProgress(c, cz)).toEqual({ done: 1, needed: 4 })
    expect(isCollected(c, cz)).toBe(false)
    c = recordCorrect(c, 'cz', 'capital')
    c = recordCorrect(c, 'cz', 'map')
    expect(isCollected(c, cz)).toBe(false)
    c = recordCorrect(c, 'cz', 'currency')
    expect(isCollected(c, cz)).toBe(true)
  })

  it('waits for another correct answer on a higher level', () => {
    setNeeded(2)
    let c = recordCorrect({}, 'cz', 'flag')
    expect(isKnown(c, 'cz', 'flag')).toBe(false)
    c = recordCorrect(c, 'cz', 'flag')
    expect(isKnown(c, 'cz', 'flag')).toBe(true)
  })

  it('skips skills the quiz never asks', () => {
    let c = {}
    c = recordCorrect(c, 'sg', 'flag')
    c = recordCorrect(c, 'sg', 'capital')
    c = recordCorrect(c, 'sg', 'map')
    c = recordCorrect(c, 'sg', 'currency')
    expect(isCollected(c, { code: 'sg', name: 'Singapur', capital: 'Singapur', currency: 'singapurský dolar', map: true })).toBe(true)

    c = recordCorrect(c, 'va', 'flag')
    c = recordCorrect(c, 'va', 'capital')
    c = recordCorrect(c, 'va', 'currency')
    expect(isCollected(c, { code: 'va', name: 'Vatikán', capital: 'Vatikán', currency: 'euro', map: false })).toBe(true)

    c = recordCorrect(c, 'mu', 'flag')
    expect(isCollected(c, { code: 'mu', name: 'Mauricius', capital: null, currency: '', map: false })).toBe(true)
  })

  it('counts every known topic, including countries that are not fully collected', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', currency: 'česká koruna', map: true },
      { code: 'sg', name: 'Singapur', capital: 'Singapur', currency: 'singapurský dolar', map: true },
    ]
    let c = {}
    expect(topicTotals(c, countries)).toEqual({ done: 0, needed: 8 })
    c = recordCorrect(c, 'cz', 'flag')
    expect(topicTotals(c, countries)).toEqual({ done: 1, needed: 8 })
  })

  it('counts each skill collection on its own', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', currency: 'česká koruna', map: true },
      { code: 'sg', name: 'Singapur', capital: 'Singapur', currency: 'singapurský dolar', map: true },
      { code: 'va', name: 'Vatikán', capital: 'Vatikán', currency: 'euro', map: false },
    ]
    let c = {}
    expect(skillTotals(c, countries, 'flag')).toEqual({ done: 0, needed: 3 })
    expect(skillTotals(c, countries, 'capital')).toEqual({ done: 0, needed: 3 })
    expect(skillTotals(c, countries, 'map')).toEqual({ done: 0, needed: 2 })
    expect(skillTotals(c, countries, 'currency')).toEqual({ done: 0, needed: 3 })
    c = recordCorrect(c, 'cz', 'flag')
    c = recordCorrect(c, 'sg', 'map')
    c = recordCorrect(c, 'va', 'currency')
    expect(skillTotals(c, countries, 'flag')).toEqual({ done: 1, needed: 3 })
    expect(skillTotals(c, countries, 'capital')).toEqual({ done: 0, needed: 3 })
    expect(skillTotals(c, countries, 'map')).toEqual({ done: 1, needed: 2 })
    expect(skillTotals(c, countries, 'currency')).toEqual({ done: 1, needed: 3 })
  })

  it('counts a neighbour country after one fully correct answer', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', currency: 'česká koruna', map: true, neighbors: ['at', 'de', 'pl', 'sk'] },
      { code: 'jp', name: 'Japonsko', capital: 'Tokio', currency: 'japonský jen', map: true, neighbors: [] },
      { code: 'lk', name: 'Srí Lanka', capital: 'Šrí Džajavardanapura Kotte', currency: '', map: true, neighbors: [] },
    ]
    let c = {}
    expect(skillTotals(c, countries, 'neighbors')).toEqual({ done: 0, needed: 1 })
    c = recordCorrect(c, 'jp', 'neighbors')
    expect(skillTotals(c, countries, 'neighbors')).toEqual({ done: 0, needed: 1 })
    c = recordCorrect(c, 'cz', 'flag')
    expect(skillTotals(c, countries, 'neighbors')).toEqual({ done: 0, needed: 1 })
    c = recordCorrect(c, 'cz', 'neighbors')
    expect(isKnown(c, 'cz', 'neighbors')).toBe(true)
    expect(skillTotals(c, countries, 'neighbors')).toEqual({ done: 1, needed: 1 })
  })

  it('counts language answers only in the language collection', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', currency: 'česká koruna', language: 'čeština', map: true, neighbors: ['at', 'de', 'pl', 'sk'] },
      { code: 'ao', name: 'Angola', capital: 'Luanda', currency: '', language: '', map: true, neighbors: ['cd'] },
    ]
    let c = recordCorrect({}, 'ao', 'language')
    expect(skillTotals(c, countries, 'language')).toEqual({ done: 0, needed: 1 })
    expect(topicProgress(c, countries[0]!)).toEqual({ done: 0, needed: 4 })
    c = recordCorrect(c, 'cz', 'language')
    expect(isKnown(c, 'cz', 'language')).toBe(true)
    expect(skillTotals(c, countries, 'language')).toEqual({ done: 1, needed: 1 })
    expect(isCollected(c, countries[0]!)).toBe(false)
  })

  it('counts neighbour answers in continent progress, but not in country progress', () => {
    const cz = { code: 'cz', name: 'Česko', capital: 'Praha', currency: 'česká koruna', language: 'čeština', map: true, region: 'Europe', neighbors: ['at', 'de', 'pl', 'sk'] }
    const jp = { code: 'jp', name: 'Japonsko', capital: 'Tokio', currency: 'japonský jen', language: 'japonština', map: true, region: 'Asia', neighbors: [] }
    let c = recordCorrect({}, 'cz', 'neighbors')
    expect(topicProgress(c, cz)).toEqual({ done: 0, needed: 4 })
    expect(isCollected(c, cz)).toBe(false)
    expect(continentTopicProgress(c, cz)).toEqual({ done: 1, needed: 6 })
    expect(continentProgress(c, [cz], 'Europe')).toEqual({ done: 1, needed: 6 })
    expect(isContinentCountryKnown(c, cz)).toBe(false)
    expect(continentProgress(c, [jp], 'Asia')).toEqual({ done: 0, needed: 5 })
    c = recordCorrect(c, 'cz', 'language')
    expect(continentTopicProgress(c, cz)).toEqual({ done: 2, needed: 6 })
    for (const skill of ['flag', 'capital', 'map', 'currency'] as const) c = recordCorrect(c, 'cz', skill)
    expect(isCollected(c, cz)).toBe(true)
    expect(isContinentCountryKnown(c, cz)).toBe(true)
    expect(continentProgress(c, [cz], 'Europe')).toEqual({ done: 6, needed: 6 })
  })

  it('leaves out countries a theme collection never asks about', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', currency: 'česká koruna', map: true },
      { code: 'sg', name: 'Singapur', capital: 'Singapur', currency: 'singapurský dolar', map: true },
      { code: 'va', name: 'Vatikán', capital: 'Vatikán', currency: 'euro', map: false },
    ]
    expect(countriesForTheme(countries, 'countries').map((country) => country.code)).toEqual(['cz', 'sg'])
    expect(countriesForTheme(countries, 'flag').map((country) => country.code)).toEqual(['cz', 'sg', 'va'])
    expect(countriesForTheme(countries, 'capital').map((country) => country.code)).toEqual(['cz', 'sg', 'va'])
    expect(countriesForTheme(countries, 'currency').map((country) => country.code)).toEqual(['cz', 'sg', 'va'])
    expect(countriesForTheme(countries, 'continent').map((country) => country.code)).toEqual(['cz', 'sg', 'va'])
    expect(countriesForTheme([...countries, { code: 'ao', name: 'Angola', capital: 'Luanda', currency: '', map: true }], 'currency').map((country) => country.code)).toEqual(['cz', 'sg', 'va'])
    expect(countriesForTheme(quizCountries, 'language')).toHaveLength(95)
    expect(countriesForTheme(quizCountries, 'language').some((country) => country.code === 'ao' || country.code === 'bj')).toBe(false)
    expect(countriesForTheme(quizCountries, 'language').some((country) => country.code === 'cz' || country.code === 'za')).toBe(true)
    expect(countriesForTheme(quizCountries, 'neighbors')).toHaveLength(159)
    expect(countriesForTheme(quizCountries, 'neighbors').some((country) => country.code === 'jp' || country.code === 'lk')).toBe(false)
    expect(countriesForTheme(quizCountries, 'neighbors').some((country) => country.code === 'sg' || country.code === 'bh')).toBe(true)
  })

  it('collects a continent only after every question about it is known', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', currency: 'česká koruna', map: true, region: 'Europe' },
      { code: 'sk', name: 'Slovensko', capital: 'Bratislava', currency: 'euro', map: true, region: 'Europe' },
      { code: 'jp', name: 'Japonsko', capital: 'Tokio', currency: 'japonský jen', map: true, region: 'Asia' },
      { code: 'ao', name: 'Angola', capital: 'Luanda', currency: '', map: true, region: 'Africa' },
    ]
    let c = {}
    expect(continentProgress(c, countries, 'Europe')).toEqual({ done: 0, needed: 8 })
    expect(continentProgress(c, countries, 'Africa')).toEqual({ done: 0, needed: 3 })
    expect(continentTotals(c, countries)).toEqual({ done: 0, needed: 5 })
    for (const skill of ['flag', 'capital', 'map'] as const) {
      c = recordCorrect(c, 'cz', skill)
      c = recordCorrect(c, 'jp', skill)
      c = recordCorrect(c, 'ao', skill)
    }
    expect(continentProgress(c, countries, 'Europe')).toEqual({ done: 3, needed: 8 })
    expect(continentProgress(c, countries, 'Africa')).toEqual({ done: 3, needed: 3 })
    expect(continentTotals(c, countries)).toEqual({ done: 1, needed: 5 })
    c = recordCorrect(c, 'cz', 'currency')
    c = recordCorrect(c, 'jp', 'currency')
    expect(continentTotals(c, countries)).toEqual({ done: 2, needed: 5 })
    for (const skill of ['flag', 'capital', 'map', 'currency'] as const) c = recordCorrect(c, 'sk', skill)
    expect(continentProgress(c, countries, 'Europe')).toEqual({ done: 8, needed: 8 })
    expect(continentTotals(c, countries)).toEqual({ done: 3, needed: 5 })
  })
})
