import { describe, expect, it } from 'vitest'
import { rememberRound, recentFor, recentKey } from './recentRounds'

describe('recent rounds', () => {
  it('keeps only the last three games of one quiz', () => {
    let history = {}
    for (const code of ['pl', 'bb', 'sr', 'cz']) {
      history = rememberRound(history, recentKey('map'), [code])
    }
    expect(recentFor(history, 'map')).toEqual([['bb'], ['sr'], ['cz']])
    expect(recentFor(history, 'flag')).toEqual([])
  })
})
