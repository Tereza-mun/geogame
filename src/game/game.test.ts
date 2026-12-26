import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import data from '../data/countries.json'
import { CONTINENTS, countriesOn } from './continents'
import { createRound, neighborLabel } from './questions'
import { createSession, mistakesOf, nextQuestion, scoreOf, submitAnswer } from './session'
import type { Continent, Country, Mode, QuestionType } from './types'

const countries: Country[] = data
const modes: Mode[] = ['flag', 'capital', 'map', 'currency', 'language', 'mix']

function expectedAnswer(country: Country, type: QuestionType) {
  if (type === 'capital') return country.capital
  if (type === 'currency') return country.currency
  if (type === 'language') return country.language
  return country.name
}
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
      expect(existsSync(`public/neighbors/${c.code}.svg`), c.code).toBe(c.neighbors.length > 0)
      expect(existsSync(`public/neighbors/blind/${c.code}.svg`), c.code).toBe(c.neighbors.length > 0)
    }
    expect(countries.find((c) => c.code === 'lk')?.neighbors).toEqual([])
    expect(countries.find((c) => c.code === 'jp')?.neighbors).toEqual([])
    expect(countries.find((c) => c.code === 'cz')?.neighbors).toEqual(['at', 'de', 'pl', 'sk'])
    expect(countries.find((c) => c.code === 'in')?.neighbors).not.toContain('lk')
    expect(countries.find((c) => c.code === 'my')?.neighbors).toEqual(['bn', 'id', 'sg', 'th'])
    expect(countries.find((c) => c.code === 'sg')?.neighbors).toEqual(['my'])
    expect(countries.find((c) => c.code === 'bh')?.neighbors).toEqual(['sa'])
    expect(countries.find((c) => c.code === 'sa')?.neighbors).toContain('bh')
    const quiz = countries.filter((c) => c.currency)
    expect(quiz).toHaveLength(95)
    expect(countries.find((c) => c.code === 'ao')?.currency).toBe('')
    expect(countries.find((c) => c.code === 'zw')?.currency).toBe('')
    expect(countries.find((c) => c.code === 'za')?.currency).toBe('rand')
    expect(countries.find((c) => c.code === 'eg')?.currency).toBe('libra')
    expect(countries.find((c) => c.code === 'ma')?.currency).toBe('dirham')
    const languageQuiz = countries.filter((c) => c.language)
    expect(languageQuiz).toHaveLength(95)
    expect(countries.find((c) => c.code === 'ao')?.language).toBe('')
    expect(countries.find((c) => c.code === 'ao')?.languages).toEqual([])
    expect(countries.find((c) => c.code === 'cz')?.language).toBe('čeština')
    expect(countries.find((c) => c.code === 'ch')?.languages).toEqual(['němčina', 'francouzština', 'italština', 'rétorománština'])
    expect(countries.find((c) => c.code === 'ca')?.language).toBe('angličtina')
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
        if (q.type === 'neighbors') {
          expect(country.neighbors.length).toBeGreaterThan(0)
          expect(q.options).not.toContain(neighborLabel(country))
          const correct = q.options.filter((_, index) => ((q.correctMask ?? 0) & (1 << index)) !== 0)
          expect(correct.length).toBeGreaterThan(0)
          for (const name of correct) {
            const neighbor = countries.find((item) => neighborLabel(item) === name)!
            expect(country.neighbors).toContain(neighbor.code)
          }
        } else {
          expect(q.options[q.correctIndex]).toBe(expectedAnswer(country, q.type))
        }
      }
    }
  })

  it('is identical for the same seed and different for another', () => {
    expect(createRound('mix', 'a', countries)).toEqual(createRound('mix', 'a', countries))
    expect(createRound('mix', 'a', countries)).not.toEqual(createRound('mix', 'b', countries))
  })

  it('mixes flags, capitals, maps, currencies, languages and neighbours', () => {
    const round = createRound('mix', 'x', countries)
    expect(new Set(round.map((q) => q.type))).toEqual(new Set(['flag', 'capital', 'map', 'currency', 'language', 'neighbors']))
    for (const q of round.filter((question) => question.type === 'currency')) {
      const country = countries.find((item) => item.code === q.countryCode)!
      expect(country.currency.length).toBeGreaterThan(0)
      expect(q.options[q.correctIndex]).toBe(country.currency)
    }
    for (const q of round.filter((question) => question.type === 'language')) {
      const country = countries.find((item) => item.code === q.countryCode)!
      expect(country.language.length).toBeGreaterThan(0)
      expect(q.options[q.correctIndex]).toBe(country.language)
    }
    for (const q of round.filter((question) => question.type === 'neighbors')) {
      const country = countries.find((item) => item.code === q.countryCode)!
      expect(country.neighbors.length).toBeGreaterThan(0)
    }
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
    const currencies = new Set(pool.flatMap((country) => country.currency || []))
    const languages = new Set(countries.flatMap((country) => country.language || []))
    const typeCount = continent === 'Oceania' ? 4 : 5
    for (let i = 0; i < 80; i++) {
      for (const count of [10, 20, 30]) {
        const round = createRound('continent', `c-${continent}-${i}`, countries, count, continent)
        expect(round).toHaveLength(count)
        expect(new Set(round.map((q) => `${q.countryCode}:${q.type}`)).size).toBe(round.length)
        const scarce = round.filter((q) => q.type === 'currency' || q.type === 'language').length
        const scarceCountries = pool.filter((country) => country.currency || country.language).length
        if (count <= pool.length && scarce <= scarceCountries) expect(new Set(round.map((q) => q.countryCode)).size).toBe(round.length)
        expect(new Set(round.map((q) => q.type)).size).toBe(typeCount)
        if (continent === 'Oceania') expect(round.some((q) => q.type === 'currency')).toBe(false)
        expect(round.some((q) => q.type === 'neighbors')).toBe(false)
        expect(round.some((q) => q.type === 'language')).toBe(true)
        for (const q of round) {
          const country = pool.find((item) => item.code === q.countryCode)
          expect(country, q.countryCode).toBeTruthy()
          expect(new Set(q.options).size).toBe(4)
          expect(q.options[q.correctIndex]).toBe(expectedAnswer(country!, q.type))
          if (q.type === 'language') {
            expect(country!.language.length).toBeGreaterThan(0)
            for (const option of q.options.filter((option) => option !== country!.language)) {
              expect(country!.languages.includes(option), `${country!.code} ${option}`).toBe(false)
            }
          }
          for (const option of q.options) {
            const known = q.type === 'capital' ? capitals : q.type === 'currency' ? currencies : q.type === 'language' ? languages : names
            expect(known.has(option), option).toBe(true)
          }
        }
      }
    }
  })

  it('offers four different currencies and keeps shared currencies as one answer', () => {
    const quiz = countries.filter((country) => country.currency)
    const currencies = new Set(quiz.map((country) => country.currency))
    const asked = new Set(quiz.map((country) => country.code))
    expect(countries.find((country) => country.code === 'bg')?.currency).toBe('euro')
    expect(countries.find((country) => country.code === 'my')?.currency).toBe('ringgit')
    expect(countries.find((country) => country.code === 'cz')?.currency).toBe('koruna')
    expect(countries.find((country) => country.code === 'au')?.currency).toBe('dolar')
    const countryNames = countries.map((country) => country.name.toLocaleLowerCase('cs'))
    // Currency labels must stay free of country names, or the options give the answer away.
    for (const currency of currencies) {
      const label = currency.toLocaleLowerCase('cs')
      expect(currency.includes(' '), currency).toBe(false)
      expect(countryNames.some((name) => label.includes(name)), currency).toBe(false)
    }
    for (let i = 0; i < 200; i++) {
      for (const q of createRound('currency', `m${i}`, countries)) {
        const country = countries.find((item) => item.code === q.countryCode)!
        expect(asked.has(q.countryCode), q.countryCode).toBe(true)
        expect(q.type).toBe('currency')
        expect(new Set(q.options).size).toBe(4)
        expect(q.options[q.correctIndex]).toBe(country.currency)
        for (const option of q.options) expect(currencies.has(option), option).toBe(true)
      }
    }
    expect(createRound('currency', 'long-currency', countries, 30)).toHaveLength(30)
  })

  it('offers four different languages and never marks another language of the country as wrong', () => {
    const quiz = countries.filter((country) => country.language)
    const labels = new Set(quiz.map((country) => country.language))
    const asked = new Set(quiz.map((country) => country.code))
    expect(countries.find((country) => country.code === 'cz')?.language).toBe('čeština')
    expect(countries.find((country) => country.code === 'at')?.language).toBe('němčina')
    expect(countries.find((country) => country.code === 'br')?.language).toBe('portugalština')
    expect(countries.find((country) => country.code === 'jp')?.language).toBe('japonština')
    for (let i = 0; i < 200; i++) {
      for (const q of createRound('language', `l${i}`, countries)) {
        const country = countries.find((item) => item.code === q.countryCode)!
        expect(asked.has(q.countryCode), q.countryCode).toBe(true)
        expect(q.type).toBe('language')
        expect(new Set(q.options).size).toBe(4)
        expect(q.options[q.correctIndex]).toBe(country.language)
        for (const option of q.options) expect(labels.has(option), option).toBe(true)
        for (const option of q.options.filter((option) => option !== country.language)) {
          expect(country.languages.includes(option), `${country.code} ${option}`).toBe(false)
        }
      }
    }
    expect(createRound('language', 'long-language', countries, 30)).toHaveLength(30)
  })

  it('keeps countries from the last three rounds out when enough others remain', () => {
    const recent: string[][] = []
    for (let game = 0; game < 6; game++) {
      const round = createRound('map', `rotate-${game}`, countries, 10, undefined, recent)
      const codes = round.map((question) => question.countryCode)
      const blocked = new Set(recent.flat())
      expect(codes.every((code) => !blocked.has(code))).toBe(true)
      recent.push(codes)
      if (recent.length > 3) recent.shift()
    }
  })

  it('still fills a round when the recent countries leave too few others', () => {
    const pool = countries.filter((country) => country.currency).map((country) => country.code)
    const recent = [pool.slice(0, 30), pool.slice(30, 60), pool.slice(60, 90)]
    const round = createRound('currency', 'tight-currency', countries, 30, undefined, recent)
    expect(round).toHaveLength(30)
    expect(new Set(round.map((question) => question.countryCode)).size).toBe(30)
    const leftover = new Set(pool.slice(90))
    expect(round.filter((question) => leftover.has(question.countryCode))).toHaveLength(leftover.size)
  })

  it('asks which shown countries share a land border', () => {
    const asked = new Set<string>()
    for (let i = 0; i < 200; i++) {
      for (const q of createRound('neighbors', `n${i}`, countries)) {
        const country = countries.find((item) => item.code === q.countryCode)!
        asked.add(q.countryCode)
        expect(q.type).toBe('neighbors')
        expect(country.neighbors.length).toBeGreaterThan(0)
        expect(q.countryCode).not.toBe('lk')
        expect(new Set(q.options).size).toBe(4)
        expect(q.countryName).toBe(neighborLabel(country))
        expect(q.options).not.toContain(neighborLabel(country))
        const correct = q.options.filter((_, index) => ((q.correctMask ?? 0) & (1 << index)) !== 0)
        const wrong = q.options.filter((_, index) => ((q.correctMask ?? 0) & (1 << index)) === 0)
        expect(correct.length).toBeGreaterThan(0)
        expect(correct.length).toBeLessThanOrEqual(3)
        if (country.neighbors.length >= 2) expect(correct.length).toBeGreaterThanOrEqual(2)
        else expect(correct.length).toBe(1)
        expect(wrong.length).toBeGreaterThan(0)
        for (const name of correct) {
          const neighbor = countries.find((item) => neighborLabel(item) === name)!
          expect(country.neighbors).toContain(neighbor.code)
        }
        for (const name of wrong) {
          const other = countries.find((item) => neighborLabel(item) === name)!
          expect(country.neighbors).not.toContain(other.code)
        }
      }
    }
    expect(asked.has('jp')).toBe(false)
    expect(asked.has('lk')).toBe(false)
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

  it('scores a neighbour question only when every shown neighbour is selected', () => {
    const questions = createRound('neighbors', 'mask', countries, 2)
    let s = createSession({ seed: 's', mode: 'neighbors', questions, players: [{ id: 'a', name: 'a' }] })
    const first = questions[0]!
    const partial = first.correctMask! & ~(first.correctMask! & -first.correctMask!)
    s = submitAnswer(s, 'a', first.correctMask!)
    expect(s.phase).toBe('reveal')
    s = nextQuestion(s)
    s = submitAnswer(s, 'a', partial)
    s = nextQuestion(s)
    expect(scoreOf(s, 'a')).toBe(1)
    expect(mistakesOf(s, 'a')).toHaveLength(1)
  })

  it('lets only the player whose turn it is answer', () => {
    let s = createSession({
      seed: 's',
      mode: 'mix',
      questions: createRound('mix', 's', countries, 2),
      players: [
        { id: 'a', name: 'a' },
        { id: 'b', name: 'b' },
      ],
      owners: ['a', 'b'],
    })
    expect(submitAnswer(s, 'b', 0)).toBe(s)
    s = submitAnswer(s, 'a', s.questions[0]!.correctIndex)
    expect(s.phase).toBe('reveal')
    s = nextQuestion(s)
    s = submitAnswer(s, 'b', (s.questions[1]!.correctIndex + 1) % 4)
    s = nextQuestion(s)
    expect(s.phase).toBe('finished')
    expect(scoreOf(s, 'a')).toBe(1)
    expect(scoreOf(s, 'b')).toBe(0)
    expect(mistakesOf(s, 'b')).toHaveLength(1)
  })
})
