import type { Continent, Mode } from '../game/types'

/** How many earlier games of the same quiz a country stays out of, when the pool is large enough. */
export const RECENT_ROUNDS = 3

const KEY = 'zemekviz:recent'

/** Country codes from the latest rounds, oldest first. */
export type RecentHistory = Record<string, string[][]>

export function recentKey(mode: Mode, continent?: Continent) {
  return continent ? `continent:${continent}` : mode
}

export function loadRecent(): RecentHistory {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
    return stored && typeof stored === 'object' ? stored : {}
  } catch {
    return {}
  }
}

export function saveRecent(history: RecentHistory) {
  try {
    localStorage.setItem(KEY, JSON.stringify(history))
  } catch {
    // Storage can be unavailable; the game still works without saving.
  }
}

export function recentFor(history: RecentHistory, key: string): string[][] {
  const rounds = history[key]
  return Array.isArray(rounds) ? rounds.filter((round) => Array.isArray(round)).slice(-RECENT_ROUNDS) : []
}

export function rememberRound(history: RecentHistory, key: string, codes: string[]): RecentHistory {
  return { ...history, [key]: [...recentFor(history, key), codes].slice(-RECENT_ROUNDS) }
}
