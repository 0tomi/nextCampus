import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSwipeGestureTracker } from './ShellDrawer'

function touch(clientX: number, clientY = 200) {
  return { touches: [{ clientX, clientY }] } as unknown as TouchEvent
}

function swipeFromEdge(viewportMatchesDrawer: boolean) {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: viewportMatchesDrawer }) })
  const openDrawer = vi.fn()
  const gesture = createSwipeGestureTracker({ current: false }, openDrawer, vi.fn())

  gesture.handleTouchStart(touch(10))
  gesture.handleTouchMove(touch(40))
  gesture.handleTouchMove(touch(120))
  gesture.handleTouchEnd()
  return openDrawer
}

describe('createSwipeGestureTracker', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens the drawer with an edge swipe on phones and portrait tablets', () => {
    expect(swipeFromEdge(true)).toHaveBeenCalledTimes(1)
  })

  it('never opens the hidden drawer on wide screens', () => {
    expect(swipeFromEdge(false)).not.toHaveBeenCalled()
  })
})
