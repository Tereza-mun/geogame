export const ROUND_LENGTHS = [10, 20, 30] as const
export type RoundLength = (typeof ROUND_LENGTHS)[number]

const KEY = 'zemekviz:length'

export function loadRoundLength(): RoundLength {
  try {
    const stored = Number(localStorage.getItem(KEY))
    if (ROUND_LENGTHS.includes(stored as RoundLength)) return stored as RoundLength
  } catch {
    // ignore
  }
  return 10
}

export function saveRoundLength(length: RoundLength) {
  try {
    localStorage.setItem(KEY, String(length))
  } catch {
    // ignore
  }
}
