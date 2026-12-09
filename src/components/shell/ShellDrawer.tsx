'use client'

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'

const SWIPE_EDGE_PX = 28
const SWIPE_OPEN_PX = 70
const SWIPE_CLOSE_PX = 60
const SWIPE_AXIS_BIAS = 1.4
/** The drawer only exists below `lg`; wider screens must never open it. */
const DRAWER_VIEWPORT_QUERY = '(max-width: 1023px)'

function isDrawerViewport(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(DRAWER_VIEWPORT_QUERY).matches
}

interface DrawerState {
  open: boolean
  pathname: string
}

/**
 * Open state for the shell drawer. The drawer closes itself whenever the route
 * changes, and can optionally follow edge-swipe gestures on touch devices.
 */
export function useShellDrawer({ pathname, swipe }: { pathname: string; swipe: boolean }) {
  const [drawer, setDrawer] = useState<DrawerState>({ open: false, pathname })
  const open = drawer.open && drawer.pathname === pathname
  const openRef = useRef(open)

  useEffect(() => {
    openRef.current = open
  }, [open])

  const openDrawer = useCallback(() => setDrawer({ open: true, pathname }), [pathname])
  const closeDrawer = useCallback(() => setDrawer({ open: false, pathname }), [pathname])

  useDrawerSwipeGestures(swipe, openRef, openDrawer, closeDrawer)

  return { open, openDrawer, closeDrawer }
}

/**
 * Modal side drawer built on <dialog>: keeps the native open state in sync,
 * closes on Escape or backdrop click and locks page scroll while open. The
 * slide-in/out motion comes from the `.drawer-left` class.
 */
export function ShellDrawer({
  open,
  onClose,
  label,
  className,
  children,
}: {
  open: boolean
  onClose: () => void
  label: string
  className: string
  children: ReactNode
}) {
  const drawerRef = useRef<HTMLDialogElement>(null)
  const closeDrawer = useEffectEvent(() => onClose())

  useEffect(() => {
    const drawer = drawerRef.current
    if (!drawer) return

    const closeFromNativeEvent = (event: Event) => {
      event.preventDefault()
      closeDrawer()
    }
    const closeFromBackdrop = (event: MouseEvent) => {
      if (event.target === drawer) closeDrawer()
    }

    if (open && !drawer.open) drawer.showModal()
    if (!open && drawer.open) drawer.close()

    drawer.addEventListener('cancel', closeFromNativeEvent)
    drawer.addEventListener('click', closeFromBackdrop)
    return () => {
      drawer.removeEventListener('cancel', closeFromNativeEvent)
      drawer.removeEventListener('click', closeFromBackdrop)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  return (
    <dialog ref={drawerRef} aria-label={label} className={className}>
      {children}
    </dialog>
  )
}

function useDrawerSwipeGestures(
  enabled: boolean,
  openRef: RefObject<boolean>,
  openDrawer: () => void,
  closeDrawer: () => void,
) {
  useEffect(() => {
    if (!enabled) return
    const gesture = createSwipeGestureTracker(openRef, openDrawer, closeDrawer)
    const options = { passive: true }

    document.addEventListener('touchstart', gesture.handleTouchStart, options)
    document.addEventListener('touchmove', gesture.handleTouchMove, options)
    document.addEventListener('touchend', gesture.handleTouchEnd, options)
    document.addEventListener('touchcancel', gesture.handleTouchEnd, options)

    return () => {
      document.removeEventListener('touchstart', gesture.handleTouchStart)
      document.removeEventListener('touchmove', gesture.handleTouchMove)
      document.removeEventListener('touchend', gesture.handleTouchEnd)
      document.removeEventListener('touchcancel', gesture.handleTouchEnd)
    }
  }, [closeDrawer, enabled, openDrawer, openRef])
}

export function createSwipeGestureTracker(
  openRef: RefObject<boolean>,
  openDrawer: () => void,
  closeDrawer: () => void,
) {
  let startX = 0
  let startY = 0
  let tracking = false
  let committed = false

  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length !== 1) return
    const touch = e.touches[0]

    if (!openRef.current && touch.clientX > SWIPE_EDGE_PX) return
    if (!openRef.current && !isDrawerViewport()) return

    tracking = true
    committed = false
    startX = touch.clientX
    startY = touch.clientY
  }

  const handleTouchMove = (e: TouchEvent) => {
    if (!tracking || e.touches.length !== 1) return
    const touch = e.touches[0]
    const deltaX = touch.clientX - startX
    const deltaY = touch.clientY - startY
    const absX = Math.abs(deltaX)
    const absY = Math.abs(deltaY)

    if (!committed && !shouldCommitSwipe(absX, absY)) {
      tracking = absX >= absY * SWIPE_AXIS_BIAS
      return
    }

    committed = true

    if (openRef.current && deltaX < -SWIPE_CLOSE_PX) {
      closeDrawer()
      tracking = false
      return
    }

    if (!openRef.current && deltaX > SWIPE_OPEN_PX) {
      openDrawer()
      tracking = false
    }
  }

  const handleTouchEnd = () => {
    tracking = false
    committed = false
  }

  return { handleTouchStart, handleTouchMove, handleTouchEnd }
}

function shouldCommitSwipe(absX: number, absY: number): boolean {
  if (absX < 10 && absY < 10) return false
  return absX >= absY * SWIPE_AXIS_BIAS
}
