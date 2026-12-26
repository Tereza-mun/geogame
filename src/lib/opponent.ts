import { cleanName, isAvatarId, type Profile } from './profile'

const KEY = 'zemekviz:opponents'
const LEGACY_KEY = 'zemekviz:opponent'

function readProfile(value: unknown): Profile | null {
  if (!value || typeof value !== 'object') return null
  const stored = value as Partial<Profile>
  const name = typeof stored.name === 'string' ? cleanName(stored.name) : ''
  if (!name || !isAvatarId(stored.avatar)) return null
  return { name, avatar: stored.avatar }
}

export function loadOpponents(): Profile[] {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as unknown
    if (Array.isArray(stored)) return stored.map(readProfile).filter((profile): profile is Profile => profile !== null).slice(0, 3)
    const legacy = readProfile(JSON.parse(localStorage.getItem(LEGACY_KEY) ?? 'null'))
    return legacy ? [legacy] : []
  } catch {
    return []
  }
}

export function saveOpponents(profiles: Profile[]) {
  try {
    const cleaned = profiles.map(readProfile).filter((profile): profile is Profile => profile !== null).slice(0, 3)
    localStorage.setItem(KEY, JSON.stringify(cleaned))
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    // ignore
  }
}

export function clearOpponents() {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    // ignore
  }
}
