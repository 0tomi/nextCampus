const NOTICE_KEY = 'nextcampus:preferences-notice'

import { isSubjectVisible, type UserPreferences } from '@/lib/preferences'

export type PreferencesNotice = 'saved' | 'empty' | 'reset'

export const PREFERENCES_NOTICE_MESSAGES: Record<PreferencesNotice, string> = {
  saved: 'Listo, tu inicio ya muestra tus materias',
  empty: 'Guardamos tus cambios. Todavía no elegiste materias para tu inicio.',
  reset: 'Listo, tu inicio vuelve a mostrar todas las materias',
}

/** Aviso al guardar: distingue si quedó al menos una materia visible. */
export function getSavedPreferencesNotice(
  years: ReadonlyArray<{ slug: string; subjects: ReadonlyArray<{ slug: string }> }>,
  prefs: UserPreferences,
): Exclude<PreferencesNotice, 'reset'> {
  const hasVisibleSubject = years.some((year) =>
    year.subjects.some((subject) => isSubjectVisible(year.slug, subject.slug, prefs)),
  )
  return hasVisibleSubject ? 'saved' : 'empty'
}

type NoticeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function getSessionStorage(): NoticeStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}

/** Guarda un aviso para mostrarlo una sola vez al volver al inicio. */
export function queuePreferencesNotice(
  notice: PreferencesNotice,
  storage: NoticeStorage | null = getSessionStorage(),
) {
  try {
    storage?.setItem(NOTICE_KEY, notice)
  } catch {
    // Sin almacenamiento disponible, simplemente no se muestra el aviso.
  }
}

/** Lee y borra el aviso pendiente, devolviendo su mensaje si existe. */
export function consumePreferencesNotice(
  storage: NoticeStorage | null = getSessionStorage(),
): string | null {
  try {
    const value = storage?.getItem(NOTICE_KEY)
    if (!value) return null
    storage?.removeItem(NOTICE_KEY)
    return Object.hasOwn(PREFERENCES_NOTICE_MESSAGES, value)
      ? PREFERENCES_NOTICE_MESSAGES[value as PreferencesNotice]
      : null
  } catch {
    return null
  }
}
