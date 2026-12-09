import { describe, expect, it, vi } from 'vitest'
import type { UserPreferences } from '@/lib/preferences'
import { syncPreferencesCookie } from './PreferencesCookieSync'

const stored: UserPreferences = { hiddenYears: [], hiddenSubjects: ['algebra'], hiddenCommissions: [] }

function run(hasServerPrefs: boolean, saved: UserPreferences | null) {
  const write = vi.fn()
  const refresh = vi.fn()
  const synced = syncPreferencesCookie({ hasServerPrefs, read: () => saved, write, refresh })
  return { synced, write, refresh }
}

describe('syncPreferencesCookie', () => {
  it('restores the cookie and refreshes once when only the browser has preferences', () => {
    const { synced, write, refresh } = run(false, stored)
    expect(synced).toBe(true)
    expect(write).toHaveBeenCalledWith(stored)
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('does nothing when the server already received the preferences', () => {
    const { synced, write, refresh } = run(true, stored)
    expect(synced).toBe(false)
    expect(write).not.toHaveBeenCalled()
    expect(refresh).not.toHaveBeenCalled()
  })

  it('does nothing when there are no saved preferences', () => {
    const { synced, write, refresh } = run(false, null)
    expect(synced).toBe(false)
    expect(write).not.toHaveBeenCalled()
    expect(refresh).not.toHaveBeenCalled()
  })
})
