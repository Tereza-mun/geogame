export const AVATARS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24'] as const
export type AvatarId = (typeof AVATARS)[number]

export type Profile = {
  name: string
  avatar: AvatarId
}

const KEY = 'zemekviz:profile'
export const MAX_NAME = 18

export function isAvatarId(value: unknown): value is AvatarId {
  return typeof value === 'string' && AVATARS.includes(value as AvatarId)
}

export function cleanName(value: string) {
  return value.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME)
}

export function loadProfile(): Profile | null {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Profile> | null
    const name = typeof stored?.name === 'string' ? cleanName(stored.name) : ''
    if (!name || !isAvatarId(stored?.avatar)) return null
    return { name, avatar: stored.avatar }
  } catch {
    return null
  }
}

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ name: cleanName(profile.name), avatar: profile.avatar }))
  } catch {
    // ignore
  }
}
