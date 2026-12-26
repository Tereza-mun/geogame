const KEY = 'zemekviz:matches'

export type MatchStats = {
  wins: number
  played: number
  ties: number
}

export const EMPTY_MATCHES: MatchStats = { wins: 0, played: 0, ties: 0 }

function count(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : 0
}

export function loadMatchStats(): MatchStats {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<MatchStats> | null
    const played = count(stored?.played)
    const wins = Math.min(count(stored?.wins), played)
    const ties = Math.min(count(stored?.ties), played - wins)
    return { wins, played, ties }
  } catch {
    return { ...EMPTY_MATCHES }
  }
}

export function saveMatchStats(stats: MatchStats) {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats))
  } catch {
    // ignore
  }
}

/** Records one finished multiplayer match for the homepage player. A tie means sharing the best score. */
export function withMatch(stats: MatchStats, mine: number, theirs: number | number[]): MatchStats {
  const others = Array.isArray(theirs) ? theirs : [theirs]
  const best = others.length ? Math.max(...others) : 0
  return {
    wins: stats.wins + (mine > best ? 1 : 0),
    played: stats.played + 1,
    ties: stats.ties + (mine === best ? 1 : 0),
  }
}

export function winRate(stats: MatchStats) {
  if (stats.played === 0) return 0
  return Math.round((stats.wins / stats.played) * 100)
}
