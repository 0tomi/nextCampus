import { describe, expect, it } from 'vitest'
import {
  PREFERENCES_NOTICE_MESSAGES,
  consumePreferencesNotice,
  queuePreferencesNotice,
} from './preferences-notice'

function createStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
  }
}

describe('preferences notice', () => {
  it('returns the queued message only once', () => {
    const storage = createStorage()
    queuePreferencesNotice('saved', storage)

    expect(consumePreferencesNotice(storage)).toBe(PREFERENCES_NOTICE_MESSAGES.saved)
    expect(consumePreferencesNotice(storage)).toBeNull()
  })

  it('ignores unknown values', () => {
    const storage = createStorage()
    storage.setItem('nextcampus:preferences-notice', 'other')

    expect(consumePreferencesNotice(storage)).toBeNull()
  })

  it('ignores inherited object keys', () => {
    const storage = createStorage()

    for (const key of ['toString', 'constructor', '__proto__']) {
      storage.setItem('nextcampus:preferences-notice', key)
      expect(consumePreferencesNotice(storage)).toBeNull()
    }
  })

  it('does nothing without storage', () => {
    expect(() => queuePreferencesNotice('reset', null)).not.toThrow()
    expect(consumePreferencesNotice(null)).toBeNull()
  })
})
