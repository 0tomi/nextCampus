'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { readPreferences, writePreferences, type UserPreferences } from '@/lib/preferences'

type SyncDeps = {
  hasServerPrefs: boolean
  read: () => UserPreferences | null
  write: (prefs: UserPreferences) => void
  refresh: () => void
}

/**
 * When the server rendered without the preferences cookie (missing or
 * expired) but this browser still has them saved, restores the cookie and
 * asks the server for the filtered content again. Returns whether it synced.
 */
export function syncPreferencesCookie({ hasServerPrefs, read, write, refresh }: SyncDeps): boolean {
  if (hasServerPrefs) return false
  const prefs = read()
  if (!prefs) return false
  write(prefs)
  refresh()
  return true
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
      refresh: () => router.refresh(),
    })
  }, [hasServerPrefs, router])

  return null
}
