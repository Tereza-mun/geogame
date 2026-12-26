import { describe, expect, it } from 'vitest'
import { winRate, withMatch, EMPTY_MATCHES } from './matchStats'

describe('match stats', () => {
  it('counts a win, a loss, and a tie for the homepage player', () => {
    const afterWin = withMatch(EMPTY_MATCHES, 6, 2)
    const afterLoss = withMatch(afterWin, 3, 5)
    const afterTie = withMatch(afterLoss, 4, 4)
    expect(afterTie).toEqual({ wins: 1, played: 3, ties: 1 })
    expect(winRate(afterTie)).toBe(33)
  })

  it('counts a win only when the homepage player is strictly ahead of everyone else', () => {
    const won = withMatch(EMPTY_MATCHES, 5, [3, 4, 1])
    const tied = withMatch(won, 4, [4, 2])
    const lost = withMatch(tied, 2, [3, 1, 3])
    expect(lost).toEqual({ wins: 1, played: 3, ties: 1 })
  })

  it('has no win rate before the first match', () => {
    expect(winRate(EMPTY_MATCHES)).toBe(0)
  })
})
