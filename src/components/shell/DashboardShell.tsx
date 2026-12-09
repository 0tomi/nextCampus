'use client'

import { useState, useEffect, useCallback, useRef, type ReactNode } from 'react'
import { Menu, X, User } from 'lucide-react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { AdminControls } from '@/components/admin/AdminControls'
import { useAdminSessionContext } from '@/components/admin/AdminSessionProvider'
import { SignOutButton } from '@/components/admin/SignOutButton'
import { NotificationBell } from '@/components/changelog/NotificationBell'
import { CampusHeaderBrand } from '@/components/shell/CampusHeaderBrand'
import { GlobalApunteSearch } from '@/components/search/GlobalApunteSearch'


// Ancho reservado a cada lado del buscador centrado del header, para que la
// marca y las acciones nunca se pisen con él.
const HEADER_SIDE_MAX = 'lg:max-w-[calc(50%-min(180px,16vw)-1.5rem)]'
const NosotrosModal = dynamic(() =>
  import('@/components/ui/NosotrosModal').then((module) => module.NosotrosModal),
)


interface DashboardShellProps {
  brand?: ReactNode
  sidebar: ReactNode
  children: ReactNode
  topbar?: ReactNode
  headerOverlay?: ReactNode
  className?: string
  mainClassName?: string
}

export function DashboardShell({
  brand,
  sidebar,
  children,
  topbar,
  headerOverlay,
  className,
  mainClassName,
}: DashboardShellProps) {
  const session = useAdminSessionContext()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [isAboutOpen, setIsAboutOpen] = useState(false)
  const [hasOpenedAbout, setHasOpenedAbout] = useState(false)
  const drawerRef = useRef<HTMLDialogElement>(null)

  function openAbout() {
    setHasOpenedAbout(true)
    setIsAboutOpen(true)
  }

  const closeDrawer = useCallback(() => setIsOpen(false), [])

  useEffect(() => {
    const drawer = drawerRef.current
    if (!drawer) return

    const handleCancel = (event: Event) => {
      event.preventDefault()
      setIsOpen(false)
    }
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === drawer) setIsOpen(false)
    }

    if (isOpen && !drawer.open) drawer.showModal()
    if (!isOpen && drawer.open) drawer.close()

    drawer.addEventListener('cancel', handleCancel)
    drawer.addEventListener('click', handleBackdropClick)
    return () => {
      drawer.removeEventListener('cancel', handleCancel)
      drawer.removeEventListener('click', handleBackdropClick)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isOpen])

  // La mascota ya no cuelga del header junto al logo (se leía como una segunda
  // marca): cada vista la ubica dentro de su contenido si la necesita.
  const resolvedHeaderOverlay = headerOverlay ?? null
  const shouldShowNotifications = session?.isAdmin === true

  return (
    <div className={cn('min-h-screen bg-surface-0 text-white', className)}>
      <header className="sticky top-0 z-40 h-[calc(4rem+var(--spacing-safe-top))] pt-safe-top border-b border-white/5 bg-surface-1">
        {/* Keep the server-rendered slot in its own child boundary. */}
        <>{resolvedHeaderOverlay}</>
        <div className="relative flex h-full items-center justify-between gap-4 px-6">
          <GlobalApunteSearch variant="desktop" />
          <div className={cn('flex min-w-0 items-center gap-3', HEADER_SIDE_MAX)}>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/70 hover:bg-white/5 hover:text-white lg:hidden transition-colors"
              aria-label="Abrir menú"
            >
              <Menu size={22} strokeWidth={2} />
            </button>
            {brand ?? (
              <CampusHeaderBrand />
            )}
          </div>
          <div className={cn('flex min-w-0 items-center justify-end gap-3', HEADER_SIDE_MAX)}>
            {shouldShowNotifications ? <NotificationBell target="all" /> : null}
            {topbar}
            {pathname === '/' ? (
              <button
                type="button"
                onClick={openAbout}
                className="hidden lg:inline-flex cursor-pointer items-center gap-2 rounded-md border border-white/10 bg-transparent px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
              >
                <User className="size-4" />
                Nosotros
              </button>
            ) : null}
            {pathname === '/admin' || pathname.startsWith('/admin/') ? (
              <AdminControls>
                <SignOutButton />
              </AdminControls>
            ) : null}
          </div>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        aria-label="Menú de navegación"
        className="drawer-left fixed inset-y-0 left-0 z-50 m-0 h-full max-h-none w-72 max-w-none flex-col border-r border-white/5 bg-[#141414] p-0 text-white shadow-2xl lg:hidden"
      >
        <div className="flex items-center justify-between border-b border-white/5 px-5 pb-4 pt-[calc(1rem+var(--spacing-safe-top))]">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/38">
            Navegación
          </span>
          <button
            type="button"
            onClick={closeDrawer}
            className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-white/50 hover:bg-white/5 hover:text-white transition-colors"
            aria-label="Cerrar menú"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {sidebar}
        </div>
      </dialog>

      <div className="flex min-h-[calc(100vh-4rem-var(--spacing-safe-top))] items-start">
        <aside className="sticky top-[calc(4rem+var(--spacing-safe-top))] h-[calc(100vh-4rem-var(--spacing-safe-top))] w-72 shrink-0 overflow-hidden border-r border-white/5 bg-surface-2 hidden lg:block">
          {sidebar}
        </aside>

        <main className={cn('min-w-0 flex-1 bg-surface-0 p-6 sm:p-8', mainClassName)}>
          {children}
        </main>
      </div>

      {hasOpenedAbout ? (
        <NosotrosModal open={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
      ) : null}
    </div>
  )
}
