import { describe, expect, it } from 'vitest'
import { continentTotals, countriesForTheme, isCollected, isKnown, recordCorrect, skillTotals, topicProgress, topicTotals } from './collection'

describe('collection', () => {
  it('counts a topic after one correct answer', () => {
    const cz = { code: 'cz', name: 'Česko', capital: 'Praha', map: true }
    let c = {}
    expect(topicProgress(c, cz)).toEqual({ done: 0, needed: 3 })
    c = recordCorrect(c, 'cz', 'flag')
    expect(isKnown(c, 'cz', 'flag')).toBe(true)
    expect(topicProgress(c, cz)).toEqual({ done: 1, needed: 3 })
    expect(isCollected(c, cz)).toBe(false)
    c = recordCorrect(c, 'cz', 'capital')
    c = recordCorrect(c, 'cz', 'map')
    expect(isCollected(c, cz)).toBe(true)
  })

  it('skips skills the quiz never asks', () => {
    let c = {}
    c = recordCorrect(c, 'sg', 'flag')
    c = recordCorrect(c, 'sg', 'capital')
    c = recordCorrect(c, 'sg', 'map')
    expect(isCollected(c, { code: 'sg', name: 'Singapur', capital: 'Singapur', map: true })).toBe(true)

    c = recordCorrect(c, 'va', 'flag')
    c = recordCorrect(c, 'va', 'capital')
    expect(isCollected(c, { code: 'va', name: 'Vatikán', capital: 'Vatikán', map: false })).toBe(true)

    c = recordCorrect(c, 'mu', 'flag')
    expect(isCollected(c, { code: 'mu', name: 'Mauricius', capital: null, map: false })).toBe(true)
  })

  it('counts every known topic, including countries that are not fully collected', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', map: true },
      { code: 'sg', name: 'Singapur', capital: 'Singapur', map: true },
    ]
    let c = {}
    expect(topicTotals(c, countries)).toEqual({ done: 0, needed: 6 })
    c = recordCorrect(c, 'cz', 'flag')
    expect(topicTotals(c, countries)).toEqual({ done: 1, needed: 6 })
  })

  it('counts each skill collection on its own', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', map: true },
      { code: 'sg', name: 'Singapur', capital: 'Singapur', map: true },
      { code: 'va', name: 'Vatikán', capital: 'Vatikán', map: false },
    ]
    let c = {}
    expect(skillTotals(c, countries, 'flag')).toEqual({ done: 0, needed: 3 })
    expect(skillTotals(c, countries, 'capital')).toEqual({ done: 0, needed: 3 })
    expect(skillTotals(c, countries, 'map')).toEqual({ done: 0, needed: 2 })
    c = recordCorrect(c, 'cz', 'flag')
    c = recordCorrect(c, 'sg', 'map')
    expect(skillTotals(c, countries, 'flag')).toEqual({ done: 1, needed: 3 })
    expect(skillTotals(c, countries, 'capital')).toEqual({ done: 0, needed: 3 })
    expect(skillTotals(c, countries, 'map')).toEqual({ done: 1, needed: 2 })
  })

  it('leaves out countries a theme collection never asks about', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', map: true },
      { code: 'sg', name: 'Singapur', capital: 'Singapur', map: true },
      { code: 'va', name: 'Vatikán', capital: 'Vatikán', map: false },
    ]
    expect(countriesForTheme(countries, 'countries').map((country) => country.code)).toEqual(['cz', 'sg', 'va'])
    expect(countriesForTheme(countries, 'flag').map((country) => country.code)).toEqual(['cz', 'sg', 'va'])
    expect(countriesForTheme(countries, 'capital').map((country) => country.code)).toEqual(['cz', 'sg', 'va'])
    expect(countriesForTheme(countries, 'continent').map((country) => country.code)).toEqual(['cz', 'sg', 'va'])
  })

  it('collects a continent only after every country on it is collected', () => {
    const countries = [
      { code: 'cz', name: 'Česko', capital: 'Praha', map: true, region: 'Europe' },
      { code: 'sk', name: 'Slovensko', capital: 'Bratislava', map: true, region: 'Europe' },
      { code: 'jp', name: 'Japonsko', capital: 'Tokio', map: true, region: 'Asia' },
    ]
    let c = {}
    expect(continentTotals(c, countries)).toEqual({ done: 0, needed: 5 })
    for (const skill of ['flag', 'capital', 'map'] as const) {
      c = recordCorrect(c, 'cz', skill)
      c = recordCorrect(c, 'jp', skill)
    }
    expect(continentTotals(c, countries)).toEqual({ done: 1, needed: 5 })
    for (const skill of ['flag', 'capital', 'map'] as const) c = recordCorrect(c, 'sk', skill)
    expect(continentTotals(c, countries)).toEqual({ done: 2, needed: 5 })
  })
})
