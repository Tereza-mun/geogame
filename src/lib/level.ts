export type PlayerLevel = 1 | 2 | 3

const KEY = 'zemekviz:level'
const CHAMPION_KEY = 'zemekviz:champion'
const LATER_KEY = 'zemekviz:level-later'

export function isPlayerLevel(value: unknown): value is PlayerLevel {
  return value === 1 || value === 2 || value === 3
}

export function loadLevel(): PlayerLevel {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '1') as unknown
    return isPlayerLevel(stored) ? stored : 1
  } catch {
    return 1
  }
}

export function saveLevel(level: PlayerLevel) {
  try {
    localStorage.setItem(KEY, JSON.stringify(level))
  } catch {
    // Storage can be unavailable; the game still works without saving.
  }
}

export function loadChampionCelebrated() {
  try {
    return localStorage.getItem(CHAMPION_KEY) === '1'
  } catch {
    return false
  }
}

export function saveChampionCelebrated() {
  try {
    localStorage.setItem(CHAMPION_KEY, '1')
  } catch {
    // ignore
  }
}

/** First level needs one correct answer. Expert needs two, Šampion needs three. */
export function neededFor(level: PlayerLevel) {
  return level
}

export function loadLevelLater(): PlayerLevel | null {
  try {
    const stored = JSON.parse(localStorage.getItem(LATER_KEY) ?? 'null') as unknown
    return isPlayerLevel(stored) ? stored : null
  } catch {
    return null
  }
}

export function saveLevelLater(level: PlayerLevel | null) {
  try {
    if (level) localStorage.setItem(LATER_KEY, JSON.stringify(level))
    else localStorage.removeItem(LATER_KEY)
  } catch {
    // ignore
  }
}

export function levelName(level: PlayerLevel) {
  if (level === 2) return 'Expert'
  if (level === 3) return 'Šampion'
  return 'Základní'
}

export function levelTitle(level: PlayerLevel) {
  if (level === 1) return ''
  return levelName(level)
}

export function nextLevel(level: PlayerLevel): PlayerLevel | null {
  if (level === 1) return 2
  if (level === 2) return 3
  return null
}
