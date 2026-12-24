import { describe, expect, it } from 'vitest'
import { cleanName, isAvatarId } from './profile'

describe('profile', () => {
  it('keeps a short trimmed name', () => {
    expect(cleanName('  Tereza   M  ')).toBe('Tereza M')
    expect(cleanName('abcdefghijklmnopqrstuvwxyz')).toHaveLength(18)
  })

  it('accepts only the known avatars', () => {
    expect(isAvatarId('01')).toBe(true)
    expect(isAvatarId('mira')).toBe(false)
    expect(isAvatarId('dragon')).toBe(false)
  })
})
