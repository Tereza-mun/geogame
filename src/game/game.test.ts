import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import data from '../data/countries.json'
import { CONTINENTS, countriesOn } from './continents'
import { createRound } from './questions'
import { createSession, mistakesOf, nextQuestion, scoreOf, submitAnswer } from './session'
import type { Continent, Country, Mode } from './types'

const countries: Country[] = data
const modes: Mode[] = ['flag', 'capital', 'map', 'mix']
const continents = CONTINENTS.map((continent) => continent.id)

describe('country data', () => {
  it('has unique names and capitals, and every image exists', () => {
    expect(countries).toHaveLength(197)
    const capitals = countries.flatMap((c) => c.capital ?? [])
    expect(new Set(countries.map((c) => c.name)).size).toBe(countries.length)
    expect(new Set(capitals).size).toBe(capitals.length)
    for (const c of countries) {
      expect(existsSync(`public/flags/${c.flag}`), c.flag).toBe(true)
      expect(existsSync(`public/maps/${c.code}.svg`), c.code).toBe(c.map)
    }
  })
})

describe('createRound', () => {
  it.each(modes)('always makes valid questions (%s)', (mode) => {
    for (let i = 0; i < 300; i++) {
      const round = createRound(mode, `seed-${i}`, countries)
      expect(round).toHaveLength(10)
      expect(new Set(round.map((q) => q.countryCode)).size).toBe(10)
      for (const q of round) {
        const country = countries.find((c) => c.code === q.countryCode)!
        expect(new Set(q.options).size).toBe(4)
        expect(q.options[q.correctIndex]).toBe(q.type === 'capital' ? country.capital : country.name)
      }
    }
  })

  it('is identical for the same seed and different for another', () => {
    expect(createRound('mix', 'a', countries)).toEqual(createRound('mix', 'a', countries))
    expect(createRound('mix', 'a', countries)).not.toEqual(createRound('mix', 'b', countries))
  })

  it('mixes all three types', () => {
    expect(new Set(createRound('mix', 'x', countries).map((q) => q.type)).size).toBe(3)
  })

  it('can make a long round of 30 different countries', () => {
    const round = createRound('mix', 'long', countries, 30)
    expect(round).toHaveLength(30)
    expect(new Set(round.map((q) => q.countryCode)).size).toBe(30)
  })

  it('asks for capitals that share the country name', () => {
    const sameName = new Set(countries.filter((c) => c.capital === c.name).map((c) => c.code))
    expect(sameName.size).toBe(7)
    const seen = new Set<string>()
    for (let i = 0; i < 800; i++) {
      for (const q of createRound('capital', `same-${i}`, countries, 30)) {
        if (sameName.has(q.countryCode)) seen.add(q.countryCode)
      }
    }
    expect(seen).toEqual(sameName)
  })

  it.each(continents)('keeps a continent round inside that continent (%s)', (continent: Continent) => {
    const pool = countriesOn(countries, continent)
    const names = new Set(pool.map((country) => country.name))
    const capitals = new Set(pool.flatMap((country) => country.capital ?? []))
    for (let i = 0; i < 80; i++) {
      for (const count of [10, 30]) {
        const round = createRound('continent', `c-${continent}-${i}`, countries, count, continent)
        expect(round).toHaveLength(Math.min(count, pool.length))
        expect(new Set(round.map((q) => q.countryCode)).size).toBe(round.length)
        expect(new Set(round.map((q) => q.type)).size).toBe(3)
        for (const q of round) {
          const country = pool.find((item) => item.code === q.countryCode)
          expect(country, q.countryCode).toBeTruthy()
          expect(new Set(q.options).size).toBe(4)
          expect(q.options[q.correctIndex]).toBe(q.type === 'capital' ? country!.capital : country!.name)
          for (const option of q.options) {
            expect(q.type === 'capital' ? capitals.has(option) : names.has(option), option).toBe(true)
          }
        }
      }
    }
  })

  it('never offers near-identical flags together', () => {
    for (let i = 0; i < 1000; i++) {
      for (const q of createRound('flag', `f${i}`, countries)) {
        if (q.countryCode === 'td') expect(q.options).not.toContain('Rumunsko')
        if (q.countryCode === 'id') expect(q.options).not.toContain('Monako')
        if (q.countryCode === 'nl') expect(q.options).not.toContain('Lucembursko')
      }
    }
  })
})

describe('session', () => {
  const start = (ids: string[]) =>
    createSession({
      seed: 's',
      mode: 'mix',
      questions: createRound('mix', 's', countries, 2),
      players: ids.map((id) => ({ id, name: id })),
    })

  it('plays through a single-player game', () => {
    let s = start(['a'])
    const [first, second] = s.questions
    s = submitAnswer(s, 'a', first!.correctIndex)
    expect(s.phase).toBe('reveal')
    expect(submitAnswer(s, 'a', 0)).toBe(s) // can't change the answer
    s = nextQuestion(s)
    s = submitAnswer(s, 'a', (second!.correctIndex + 1) % 4)
    s = nextQuestion(s)
    expect(s.phase).toBe('finished')
    expect(scoreOf(s, 'a')).toBe(1)
    expect(mistakesOf(s, 'a')).toHaveLength(1)
  })

  it('waits for every player before revealing', () => {
    let s = start(['a', 'b'])
    s = submitAnswer(s, 'a', 0)
    expect(s.phase).toBe('question')
    expect(nextQuestion(s)).toBe(s)
    s = submitAnswer(s, 'b', 1)
    expect(s.phase).toBe('reveal')
  })
})
