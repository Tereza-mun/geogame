import { cleanName, isAvatarId, type Profile } from './profile'

const KEY = 'zemekviz:opponent'

export function loadOpponent(): Profile | null {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Profile> | null
    const name = typeof stored?.name === 'string' ? cleanName(stored.name) : ''
    if (!name || !isAvatarId(stored?.avatar)) return null
    return { name, avatar: stored.avatar }
  } catch {
    return null
  }
}

export function saveOpponent(profile: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ name: cleanName(profile.name), avatar: profile.avatar }))
  } catch {
    // ignore
  }
}

export function clearOpponent() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}
