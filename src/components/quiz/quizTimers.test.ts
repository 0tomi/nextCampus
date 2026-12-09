import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { startRankedClock } from './rankedClock'
import { startExamCountdown } from './useExamTimer'

/**
 * Installs fake timers starting at `now` and stubs `document`/`window` with
 * bare EventTargets so tests can dispatch `visibilitychange` and `focus`.
 * Each test registers its timer cleanup through `track`.
 */
function useTimerEnvironment(now: number) {
  const env = {
    page: new EventTarget(),
    browser: new EventTarget(),
    cleanup: undefined as (() => void) | undefined,
    track(stop: () => void) {
      env.cleanup = stop
      return stop
    },
  }

  beforeEach(() => {
    vi.useFakeTimers({ now })
    env.page = new EventTarget()
    env.browser = new EventTarget()
    vi.stubGlobal('document', env.page)
    vi.stubGlobal('window', env.browser)
  })

  afterEach(() => {
    env.cleanup?.()
    env.cleanup = undefined
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  return env
}

describe('exam countdown', () => {
  const env = useTimerEnvironment(0)

  it('catches up after background suspension and expires only once on resume', () => {
    const onTick = vi.fn()
    const onExpire = vi.fn()
    env.track(startExamCountdown(60_000, onTick, onExpire))
    vi.setSystemTime(45_500)
    env.page.dispatchEvent(new Event('visibilitychange'))
    expect(onTick).toHaveBeenLastCalledWith(15)
    vi.setSystemTime(65_000)
    env.browser.dispatchEvent(new Event('focus'))
    env.page.dispatchEvent(new Event('visibilitychange'))
    vi.advanceTimersByTime(5000)
    expect(onTick).toHaveBeenLastCalledWith(0)
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('uses elapsed time when a delayed timer runs, without a resume event', () => {
    const onTick = vi.fn()
    const onExpire = vi.fn()
    env.track(startExamCountdown(60_000, onTick, onExpire))
    vi.setSystemTime(58_500)
    vi.advanceTimersByTime(1000)
    expect(onTick).toHaveBeenLastCalledWith(1)
    vi.advanceTimersByTime(1000)
    expect(onTick).toHaveBeenLastCalledWith(0)
    expect(onExpire).toHaveBeenCalledOnce()
  })

  it('cancels old sessions and starts a fresh deadline after reset', () => {
    const oldExpire = vi.fn()
    const oldTick = vi.fn()
    env.track(startExamCountdown(1000, oldTick, oldExpire))()
    const newTick = vi.fn()
    const newExpire = vi.fn()
    env.track(startExamCountdown(5000, newTick, newExpire))
    vi.advanceTimersByTime(1000)
    env.browser.dispatchEvent(new Event('focus'))
    expect(oldTick).toHaveBeenCalledTimes(1)
    expect(oldExpire).not.toHaveBeenCalled()
    expect(newTick).toHaveBeenLastCalledWith(4)
    vi.advanceTimersByTime(4000)
    expect(newExpire).toHaveBeenCalledOnce()
  })

  it('immediately expires an already elapsed deadline without negative seconds', () => {
    vi.setSystemTime(2000)
    const onTick = vi.fn()
    const onExpire = vi.fn()
    env.track(startExamCountdown(1000, onTick, onExpire))
    expect(onTick).toHaveBeenCalledWith(0)
    expect(onExpire).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('ranked clock', () => {
  const env = useTimerEnvironment(100_000)

  it('uses the server elapsed anchor, includes ready time, and catches up after suspension', () => {
    const tick = vi.fn()
    env.track(startRankedClock({ elapsedAtSyncMs: 5000, syncedAtMs: 90_000 }, tick))
    expect(tick).toHaveBeenLastCalledWith(15)
    vi.advanceTimersByTime(2000)
    expect(tick).toHaveBeenLastCalledWith(17)
    vi.setSystemTime(200_000)
    env.page.dispatchEvent(new Event('visibilitychange'))
    expect(tick).toHaveBeenLastCalledWith(115)
    vi.setSystemTime(210_000)
    env.browser.dispatchEvent(new Event('focus'))
    expect(tick).toHaveBeenLastCalledWith(125)
  })

  it('cleans up timer and resume listeners when leaving running phase; new sessions start fresh', () => {
    const oldTick = vi.fn()
    env.track(startRankedClock({ elapsedAtSyncMs: 0, syncedAtMs: 100_000 }, oldTick))()
    expect(vi.getTimerCount()).toBe(0)
    const tick = vi.fn()
    env.track(startRankedClock({ elapsedAtSyncMs: 2000, syncedAtMs: 100_000 }, tick))
    vi.advanceTimersByTime(1000)
    env.page.dispatchEvent(new Event('visibilitychange'))
    env.browser.dispatchEvent(new Event('focus'))
    expect(oldTick).toHaveBeenCalledOnce()
    expect(tick).toHaveBeenLastCalledWith(3)
  })

  it('keeps displaying elapsed time beyond the budget without introducing auto-submit', () => {
    const tick = vi.fn()
    env.track(startRankedClock({ elapsedAtSyncMs: 3_700_000, syncedAtMs: 100_000 }, tick))
    expect(tick).toHaveBeenLastCalledWith(3700)
  })
})
