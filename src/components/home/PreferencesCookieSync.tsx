'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { PREFERENCES_KEY, readPreferences, writePreferences, type UserPreferences } from '@/lib/preferences'

type SyncDeps = {
  hasServerPrefs: boolean
  read: () => UserPreferences | null
  write: (prefs: UserPreferences) => void
  hasCookie: () => boolean
  refresh: () => void
}

/**
 * When the server rendered without the preferences cookie (missing or
 * expired) but this browser still has them saved, restores the cookie and
 * asks the server for the filtered content again. Returns whether it synced.
 */
export function syncPreferencesCookie({ hasServerPrefs, read, write, hasCookie, refresh }: SyncDeps): boolean {
  if (hasServerPrefs) return false
  const prefs = read()
  if (!prefs) return false
  write(prefs)
  if (!hasCookie()) return false
  refresh()
  return true
}

function browserHasPreferencesCookie(): boolean {
  return document.cookie.split(';').some((part) => part.trim().startsWith(`${PREFERENCES_KEY}=`))
}

export function PreferencesCookieSync({ hasServerPrefs }: { hasServerPrefs: boolean }) {
  const router = useRouter()
  const syncedRef = useRef(false)

  useEffect(() => {
    if (syncedRef.current) return
    syncedRef.current = syncPreferencesCookie({
      hasServerPrefs,
      read: readPreferences,
      write: writePreferences,
      hasCookie: browserHasPreferencesCookie,
      refresh: () => router.refresh(),
    })
  }, [hasServerPrefs, router])

  return null
}
