import type { Mode } from '../game/types'

const KEY = 'zemekviz:best'
export type BestScores = Partial<Record<Mode, number>>

// Storage can be unavailable (e.g. private browsing); the game works without it.
export function loadBestScores(): BestScores {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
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
