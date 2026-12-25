import { describe, expect, it } from 'vitest'
import { isPlayerLevel, levelName, levelTitle, neededFor, nextLevel } from './level'

describe('level', () => {
  it('asks for more correct answers on later levels', () => {
    expect(neededFor(1)).toBe(1)
    expect(neededFor(2)).toBe(2)
    expect(neededFor(3)).toBe(3)
  })

  it('moves from the first level to Expert and then Šampion', () => {
    expect(nextLevel(1)).toBe(2)
    expect(levelName(1)).toBe('Základní')
    expect(levelTitle(1)).toBe('')
    expect(levelTitle(2)).toBe('Expert')
    expect(nextLevel(2)).toBe(3)
    expect(levelTitle(3)).toBe('Šampion')
    expect(nextLevel(3)).toBeNull()
  })

  it('accepts only the three player levels', () => {
    expect(isPlayerLevel(1)).toBe(true)
    expect(isPlayerLevel(2)).toBe(true)
    expect(isPlayerLevel(3)).toBe(true)
    expect(isPlayerLevel(4)).toBe(false)
    expect(isPlayerLevel('2')).toBe(false)
  })
})
