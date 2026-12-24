import { describe, expect, it } from 'vitest'
import { isCollected, isKnown, recordCorrect } from './collection'

describe('collection', () => {
  it('needs two correct answers for each skill', () => {
    let c = {}
    c = recordCorrect(c, 'cz', 'flag')
    expect(isKnown(c, 'cz', 'flag')).toBe(false)
    c = recordCorrect(c, 'cz', 'flag')
    expect(isKnown(c, 'cz', 'flag')).toBe(true)
    const cz = { code: 'cz', name: 'Česko', capital: 'Praha', map: true }
    expect(isCollected(c, cz)).toBe(false)
    for (const skill of ['capital', 'map'] as const) {
      c = recordCorrect(c, 'cz', skill)
      c = recordCorrect(c, 'cz', skill)
    }
    expect(isCollected(c, cz)).toBe(true)
  })

  it('skips skills the quiz never asks', () => {
    let c = {}
    c = recordCorrect(c, 'sg', 'flag')
    c = recordCorrect(c, 'sg', 'flag')
    c = recordCorrect(c, 'sg', 'map')
    c = recordCorrect(c, 'sg', 'map')
    expect(isCollected(c, { code: 'sg', name: 'Singapur', capital: 'Singapur', map: true })).toBe(true)

    c = recordCorrect(c, 'va', 'flag')
    c = recordCorrect(c, 'va', 'flag')
    expect(isCollected(c, { code: 'va', name: 'Vatikán', capital: 'Vatikán', map: false })).toBe(true)
  })
})
