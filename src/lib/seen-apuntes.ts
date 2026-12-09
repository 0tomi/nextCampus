export const MAX_SEEN_APUNTES = 100

export function limitSeenApunteIds(ids: string[]): string[] {
  const unique = [...new Set(ids.filter(Boolean))]
  while (unique.length > MAX_SEEN_APUNTES) unique.shift()
  return unique
}

export function parseSeenApunteIds(value: string | null): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value) as unknown
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

/** Días durante los cuales un apunte puede mostrarse como "Nuevo". */
export const NEW_APUNTE_WINDOW_DAYS = 14

export function isRecentApunte(updatedAt: Date | string, now: number = Date.now()): boolean {
  const time = new Date(updatedAt).getTime()
  if (Number.isNaN(time)) return false
  return now - time <= NEW_APUNTE_WINDOW_DAYS * 24 * 60 * 60 * 1000
}
