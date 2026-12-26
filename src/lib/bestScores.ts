import type { Continent, Mode } from '../game/types'
import type { RoundLength } from './roundLength'

const KEY = 'zemekviz:best'
type BestKey = `${Mode}:${RoundLength}` | `continent:${Continent}:${RoundLength}`
/** Older versions stored a plain score per mode; those games were always 10 questions. */
export type BestScores = Partial<Record<BestKey, number>>

function key(mode: Mode, length: RoundLength, continent?: Continent): BestKey {
  return continent ? `continent:${continent}:${length}` : `${mode}:${length}`
}

export function bestOf(scores: BestScores, mode: Mode, length: RoundLength, continent?: Continent): number | undefined {
  return scores[key(mode, length, continent)]
}

export function withBest(
  scores: BestScores,
  mode: Mode,
  length: RoundLength,
  score: number,
  continent?: Continent,
): BestScores {
  return { ...scores, [key(mode, length, continent)]: score }
}

// Storage can be unavailable (e.g. private browsing); the game works without it.
export function loadBestScores(): BestScores {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
    const scores: BestScores = {}
    for (const [name, value] of Object.entries(stored)) {
      if (typeof value !== 'number') continue
      // "flag" from before round lengths existed becomes "flag:10".
      const migrated = name.includes(':') ? name : `${name}:10`
      if (/^(flag|capital|map|currency|language|neighbors|mix):(10|20|30)$/.test(migrated)) scores[migrated as keyof BestScores] = value
      if (/^continent:(Europe|Asia|Africa|Americas|Oceania):(10|20|30)$/.test(migrated)) {
        scores[migrated as keyof BestScores] = value
      }
    }
    return scores
  } catch {
    return {}
  }
}

export function saveBestScores(scores: BestScores) {
  try {
    localStorage.setItem(KEY, JSON.stringify(scores))
  } catch {
    // ignore
  }
}
