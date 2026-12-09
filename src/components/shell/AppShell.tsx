'use client'

import Image from 'next/image'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronLeft, Menu, User, X } from 'lucide-react'
import { AdminControls } from '@/components/admin/AdminControls'
import { useAdminSessionContext } from '@/components/admin/AdminSessionProvider'
import { SignOutButton } from '@/components/admin/SignOutButton'
import { NotificationBell } from '@/components/changelog/NotificationBell'
import { GlobalApunteSearch } from '@/components/search/GlobalApunteSearch'
import type { UserPreferences } from '@/lib/preferences'
import { cn } from '@/lib/utils'
import { CampusHeaderBrand } from './CampusHeaderBrand'
import { CareerDrawer, type CareerDrawerYear } from './CareerDrawer'
import { ShellDrawer, useShellDrawer } from './ShellDrawer'

export type { CareerDrawerSubject, CareerDrawerYear } from './CareerDrawer'

// Width reserved on each side of the centered header search so the brand and
// the actions never overlap it.
const HEADER_SIDE_MAX = 'lg:max-w-[calc(50%-min(180px,16vw)-1.5rem)]'
const NosotrosModal = dynamic(() =>
  import('@/components/ui/NosotrosModal').then((module) => module.NosotrosModal),
)

/** Compact campus chrome: topbar title/back action and the career drawer. */
interface ShellNavigation {
  title?: string
  subtitle?: string
  /** `true` goes back in history; a string navigates to that path. */
  onBack?: boolean | string
  drawerYears: readonly CareerDrawerYear[]
  careerName: string
  currentYearSlug?: string
  initialPrefs?: UserPreferences | null
}

interface AppShellProps {
  children: ReactNode
  mainClassName?: string
  /** Side navigation shown from the `lg` breakpoint. */
  sidebar?: ReactNode
  /** Extra actions for the desktop header. */
  topbar?: ReactNode
  headerOverlay?: ReactNode
  brand?: ReactNode
  /**
   * Campus navigation. When present the shell uses the compact topbar and the
   * career drawer below `lg` (and the desktop chrome above it if a `sidebar`
   * is given). Without it the desktop header is used at every width and the
   * drawer shows the `sidebar`.
   */
  navigation?: ShellNavigation
}

/** Single application shell: header, navigation drawer, sidebar and content. */
export function AppShell({
  children,
  mainClassName,
  sidebar,
  topbar,
  headerOverlay,
  brand,
  navigation,
}: AppShellProps) {
  const session = useAdminSessionContext()
  const pathname = usePathname()
  const drawer = useShellDrawer({ pathname, swipe: Boolean(navigation) })
  const showNotifications = session?.isAdmin === true

  if (navigation) {
    const hasDesktopChrome = Boolean(sidebar)

    return (
      <div className="min-h-screen bg-surface-0 text-white">
        <CampusTopbar
          navigation={navigation}
          desktop={hasDesktopChrome ? { topbar, headerOverlay } : null}
          showNotifications={showNotifications}
          onOpenMenu={drawer.openDrawer}
        />
        <CareerDrawer
          open={drawer.open}
          onClose={drawer.closeDrawer}
          careerName={navigation.careerName}
          currentYearSlug={navigation.currentYearSlug}
          drawerYears={navigation.drawerYears}
          initialPrefs={navigation.initialPrefs}
          pathname={pathname}
        />
        <div
          className={
            hasDesktopChrome
              ? 'lg:flex lg:items-start lg:pt-[calc(4rem+var(--spacing-safe-top))]'
              : undefined
          }
        >
          {sidebar ? <ShellSidebar>{sidebar}</ShellSidebar> : null}
          <main
            className={cn(
              'pb-12 pt-[calc(3.5rem+var(--spacing-safe-top))]',
              hasDesktopChrome && 'min-w-0 flex-1 lg:p-8 lg:pt-8',
              mainClassName,
            )}
          >
            {children}
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface-0 text-white">
      <DashboardHeader
        brand={brand}
        topbar={topbar}
        headerOverlay={headerOverlay}
        pathname={pathname}
        showNotifications={showNotifications}
        onOpenMenu={drawer.openDrawer}
      />
      <ShellDrawer
        open={drawer.open}
        onClose={drawer.closeDrawer}
        label="Menú de navegación"
        className="drawer-left fixed inset-y-0 left-0 z-50 m-0 h-full max-h-none w-72 max-w-none flex-col border-r border-white/5 bg-[#141414] p-0 text-white shadow-2xl lg:hidden"
      >
        <div className="flex items-center justify-between border-b border-white/5 px-5 pb-4 pt-[calc(1rem+var(--spacing-safe-top))]">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/38">
            Navegación
          </span>
          <button
            type="button"
            onClick={drawer.closeDrawer}
            className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-white/50 hover:bg-white/5 hover:text-white transition-colors"
            aria-label="Cerrar menú"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{sidebar}</div>
      </ShellDrawer>

      <div className="flex min-h-[calc(100vh-4rem-var(--spacing-safe-top))] items-start">
        {sidebar ? <ShellSidebar>{sidebar}</ShellSidebar> : null}
        <main className={cn('min-w-0 flex-1 bg-surface-0 p-6 sm:p-8', mainClassName)}>
          {children}
        </main>
      </div>
    </div>
  )
}

function ShellSidebar({ children }: { children: ReactNode }) {
  return (
    <aside className="sticky top-[calc(4rem+var(--spacing-safe-top))] hidden h-[calc(100vh-4rem-var(--spacing-safe-top))] w-72 shrink-0 overflow-hidden border-r border-white/5 bg-surface-2 lg:block">
      {children}
    </aside>
  )
}

function DashboardHeader({
  brand,
  topbar,
  headerOverlay,
  pathname,
  showNotifications,
  onOpenMenu,
}: {
  brand?: ReactNode
  topbar?: ReactNode
  headerOverlay?: ReactNode
  pathname: string
  showNotifications: boolean
  onOpenMenu: () => void
}) {
  const [isAboutOpen, setIsAboutOpen] = useState(false)
  const [hasOpenedAbout, setHasOpenedAbout] = useState(false)

  function openAbout() {
    setHasOpenedAbout(true)
    setIsAboutOpen(true)
  }

  // The mascot no longer hangs from the header next to the logo (it read as a
  // second brand): each view places it inside its own content when needed.
  const resolvedHeaderOverlay = headerOverlay ?? null

  return (
    <>
      <header className="sticky top-0 z-40 h-[calc(4rem+var(--spacing-safe-top))] pt-safe-top border-b border-white/5 bg-surface-1">
        {/* Keep the server-rendered slot in its own child boundary. */}
        <>{resolvedHeaderOverlay}</>
        <div className="relative flex h-full items-center justify-between gap-4 px-6">
          <GlobalApunteSearch variant="desktop" />
          <div className={cn('flex min-w-0 items-center gap-3', HEADER_SIDE_MAX)}>
            <button
              type="button"
              onClick={onOpenMenu}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/70 hover:bg-white/5 hover:text-white lg:hidden transition-colors"
              aria-label="Abrir menú"
            >
              <Menu size={22} strokeWidth={2} />
            </button>
            {brand ?? <CampusHeaderBrand />}
          </div>
          <div className={cn('flex min-w-0 items-center justify-end gap-3', HEADER_SIDE_MAX)}>
            {showNotifications ? <NotificationBell target="all" /> : null}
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
      {hasOpenedAbout ? (
        <NosotrosModal open={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
      ) : null}
    </>
  )
}

function CampusTopbar({
  navigation,
  desktop,
  showNotifications,
  onOpenMenu,
}: {
  navigation: ShellNavigation
  desktop: { topbar?: ReactNode; headerOverlay?: ReactNode } | null
  showNotifications: boolean
  onOpenMenu: () => void
}) {
  const { push, back } = useRouter()
  const { title, subtitle, onBack } = navigation
  const handleLeadingAction = onBack
    ? typeof onBack === 'string'
      ? () => push(onBack)
      : () => back()
    : onOpenMenu

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 h-[calc(3.5rem+var(--spacing-safe-top))] pt-safe-top border-b border-white/5 bg-[rgba(20,20,20,0.92)] backdrop-blur-[14px] backdrop-saturate-[1.8]',
        desktop && 'lg:h-[calc(4rem+var(--spacing-safe-top))] lg:bg-surface-1',
      )}
    >
      {desktop?.headerOverlay}
      <div className="flex h-full items-center justify-between px-3">
        <button
          type="button"
          aria-label={onBack ? 'Volver' : 'Abrir menú'}
          onClick={handleLeadingAction}
          className={cn(
            desktop && 'lg:hidden',
            'flex size-11 cursor-pointer items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/5 hover:text-white',
          )}
        >
          {onBack ? (
            <ChevronLeft size={22} strokeWidth={2.5} />
          ) : (
            <Menu size={22} strokeWidth={2} />
          )}
        </button>

        <Link
          href="/"
          className={cn(
            'mx-3 flex min-w-0 flex-1 cursor-pointer items-center gap-2.5',
            desktop && 'lg:hidden',
          )}
        >
          <Image
            src="/mascot-icon.svg"
            alt=""
            aria-hidden
            width={30}
            height={30}
            className="size-[30px] shrink-0"
          />
          <div className="flex min-w-0 flex-col">
            {title && (
              <span className="truncate text-sm font-bold leading-tight text-white">
                {title}
              </span>
            )}
            {subtitle && (
              <span className="truncate text-[9px] font-bold uppercase leading-tight tracking-[0.18em] text-white/40">
                {subtitle}
              </span>
            )}
          </div>
        </Link>

        {desktop ? (
          <div className="hidden lg:block">
            <CampusHeaderBrand />
          </div>
        ) : null}
        <div className={cn('flex min-w-0 shrink-0 items-center justify-end gap-1 lg:gap-3', HEADER_SIDE_MAX)}>
          <GlobalApunteSearch variant={desktop ? 'responsive' : 'mobile'} />
          {showNotifications ? (
            <NotificationBell target={desktop ? 'all' : 'mobile'} />
          ) : null}
          {desktop ? <div className="hidden lg:block">{desktop.topbar}</div> : null}
        </div>
      </div>
    </header>
  )
}
