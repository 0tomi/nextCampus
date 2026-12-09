'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import {
  ChevronRight,
  Map,
  Shield,
  SlidersHorizontal,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useAdminSessionContext } from '@/components/admin/AdminSessionProvider'
import { usePreferences } from '@/hooks/usePreferences'
import { APP_NAME } from '@/lib/brand'
import { isSubjectVisible, isYearVisible, type UserPreferences } from '@/lib/preferences'
import { cn } from '@/lib/utils'
import { getYearColorClasses } from '@/lib/yearColors'
import { ShellDrawer } from './ShellDrawer'

const SUBJECTS_VIEW_THRESHOLD = 10

export interface CareerDrawerSubject {
  id: string
  slug: string
  nombre: string
}

export interface CareerDrawerYear {
  slug: string
  nombre: string
  color?: string | null
  subjectsCount: number
  orden: number
  subjects?: CareerDrawerSubject[]
}

interface CareerDrawerProps {
  open: boolean
  onClose: () => void
  careerName: string
  currentYearSlug?: string
  drawerYears: readonly CareerDrawerYear[]
  initialPrefs?: UserPreferences | null
  pathname: string
}

interface DrawerNavigationProps {
  isSubjectsView: boolean
  hasPreferences: boolean
  pathname: string
  currentYearSlug?: string
  years: CareerDrawerYear[]
  allYears: readonly CareerDrawerYear[]
  onClose: () => void
}

interface DrawerSubjectListProps {
  pathname: string
  years: CareerDrawerYear[]
  onClose: () => void
}

interface DrawerYearListProps {
  currentYearSlug?: string
  years: readonly CareerDrawerYear[]
  onClose: () => void
}

interface DrawerFooterProps {
  isAdmin: boolean
  pathname: string
  onClose: () => void
}

interface DrawerUtilityLinkProps {
  href: string
  label: string
  eyebrow: string
  Icon: LucideIcon
  active: boolean
  onClose: () => void
  prefetch?: boolean
}

/**
 * Career navigation drawer: lists the visible years (or their subjects when
 * there are only a few) plus the account, settings and map shortcuts.
 */
export function CareerDrawer({
  open,
  onClose,
  careerName,
  currentYearSlug,
  drawerYears,
  initialPrefs = null,
  pathname,
}: CareerDrawerProps) {
  const session = useAdminSessionContext()
  const { prefs } = usePreferences(initialPrefs)
  const years = useVisibleDrawerYears(drawerYears, prefs)
  const isSubjectsView = countVisibleSubjects(years) < SUBJECTS_VIEW_THRESHOLD

  return (
    <ShellDrawer
      open={open}
      onClose={onClose}
      label="Menú principal"
      className="drawer-left fixed inset-y-0 left-0 z-[70] m-0 h-full w-[304px] max-h-none max-w-none flex-col border-r border-white/[0.06] bg-[#141414] p-0 text-white shadow-[24px_0_60px_rgba(0,0,0,0.5)]"
    >
      <DrawerHeader careerName={careerName} onClose={onClose} />
      <DrawerNavigation
        isSubjectsView={isSubjectsView}
        hasPreferences={prefs !== null}
        pathname={pathname}
        currentYearSlug={currentYearSlug}
        years={years}
        allYears={drawerYears}
        onClose={onClose}
      />
      <DrawerFooter
        isAdmin={session?.isAdmin === true}
        pathname={pathname}
        onClose={onClose}
      />
    </ShellDrawer>
  )
}

function useVisibleDrawerYears(
  drawerYears: readonly CareerDrawerYear[],
  prefs: UserPreferences | null,
) {
  return useMemo(
    () =>
      drawerYears.reduce<CareerDrawerYear[]>((acc, year) => {
        if (!isYearVisible(year.slug, prefs)) return acc

        const subjects = (year.subjects ?? []).filter((subject) =>
          isSubjectVisible(year.slug, subject.slug, prefs),
        )
        acc.push({ ...year, subjects })
        return acc
      }, []),
    [drawerYears, prefs],
  )
}

function countVisibleSubjects(years: CareerDrawerYear[]) {
  return years.reduce((sum, year) => sum + (year.subjects?.length ?? 0), 0)
}

function DrawerHeader({
  careerName,
  onClose,
}: {
  careerName: string
  onClose: () => void
}) {
  return (
    <div className="flex items-start justify-between border-b border-white/5 px-5 pb-4 pt-[calc(1.25rem+var(--spacing-safe-top))]">
      <div className="flex flex-col gap-0.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
          CARRERA
        </span>
        <span className="text-[17px] font-black leading-snug text-white">
          {careerName}
        </span>
      </div>
      <button
        type="button"
        aria-label="Cerrar menú"
        onClick={onClose}
        className="mt-0.5 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/5 hover:text-white"
      >
        <X size={18} strokeWidth={2} />
      </button>
    </div>
  )
}

function DrawerNavigation({
  isSubjectsView,
  hasPreferences,
  pathname,
  currentYearSlug,
  years,
  allYears,
  onClose,
}: DrawerNavigationProps) {
  return (
    <nav className="flex-1 overflow-y-auto scrollbar-none px-3 py-4">
      {isSubjectsView ? (
        <div className="mb-5">
          <span className="mb-2 block px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
            {hasPreferences ? 'MIS MATERIAS' : 'MATERIAS'}
          </span>
          <DrawerSubjectList
            pathname={pathname}
            years={years}
            onClose={onClose}
          />
        </div>
      ) : null}
      <span className="mb-2 block px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
        AÑOS ACADÉMICOS
      </span>
      <DrawerYearList
        currentYearSlug={currentYearSlug}
        years={allYears}
        onClose={onClose}
      />
    </nav>
  )
}

function DrawerSubjectList({
  pathname,
  years,
  onClose,
}: DrawerSubjectListProps) {
  return (
    <ul className="flex flex-col gap-1">
      {years.map((year) => (
        <DrawerSubjectGroup
          key={year.slug}
          pathname={pathname}
          year={year}
          onClose={onClose}
        />
      ))}
    </ul>
  )
}

function DrawerSubjectGroup({
  pathname,
  year,
  onClose,
}: {
  pathname: string
  year: CareerDrawerYear
  onClose: () => void
}) {
  const subjects = year.subjects ?? []
  if (subjects.length === 0) return null

  return (
    <>
      <li className="px-3 pb-1 pt-3 first:pt-0">
        <span className="text-[10px] font-black uppercase tracking-[0.15em] text-white/30">
          {year.nombre}
        </span>
      </li>
      {subjects.map((subject, subjectIndex) => (
        <DrawerSubjectLink
          key={subject.id}
          pathname={pathname}
          subject={subject}
          subjectIndex={subjectIndex}
          year={year}
          onClose={onClose}
        />
      ))}
    </>
  )
}

function DrawerSubjectLink({
  pathname,
  subject,
  subjectIndex,
  year,
  onClose,
}: {
  pathname: string
  subject: CareerDrawerSubject
  subjectIndex: number
  year: CareerDrawerYear
  onClose: () => void
}) {
  const colors = getYearColorClasses({ slug: year.slug, color: year.color })
  const href = `/${year.slug}/${subject.slug}`
  const isActive = pathname === href

  return (
    <li>
      <Link
        href={href}
        onClick={onClose}
        className={cn(
          'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
          isActive ? 'bg-white/5' : 'hover:bg-white/5',
        )}
      >
        <div
          className={cn(
            'flex size-[34px] shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-white',
            colors.badgeClassName,
          )}
          style={colors.style}
        >
          <span className="text-[13px] font-black leading-none">
            {subjectIndex + 1}
          </span>
        </div>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-bold leading-tight text-white">
            {subject.nombre}
          </span>
        </span>
        <ChevronRight
          size={15}
          strokeWidth={2}
          className="shrink-0 text-white/30"
        />
      </Link>
    </li>
  )
}

function DrawerYearList({
  currentYearSlug,
  years,
  onClose,
}: DrawerYearListProps) {
  return (
    <ul className="flex flex-col gap-1">
      {years.map((year) => (
        <DrawerYearLink
          key={year.slug}
          currentYearSlug={currentYearSlug}
          year={year}
          onClose={onClose}
        />
      ))}
    </ul>
  )
}

function DrawerYearLink({
  currentYearSlug,
  year,
  onClose,
}: {
  currentYearSlug?: string
  year: CareerDrawerYear
  onClose: () => void
}) {
  const colorClasses = getYearColorClasses({
    slug: year.slug,
    color: year.color,
  })
  const isActive = year.slug === currentYearSlug
  const subjectsCount = year.subjects?.length ?? 0

  return (
    <li>
      <Link
        href={`/${year.slug}`}
        onClick={onClose}
        className={cn(
          'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
          isActive ? 'bg-white/5' : 'hover:bg-white/5',
        )}
      >
        <div
          className={cn(
            'flex size-[34px] shrink-0 items-center justify-center rounded-md bg-gradient-to-br',
            colorClasses.badgeClassName,
          )}
          style={colorClasses.style}
        >
          <span className="text-[13px] font-black leading-none">
            {year.orden}
          </span>
        </div>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-bold leading-tight text-white">
            {year.nombre}
          </span>
          <span className="mt-0.5 text-[10px] font-bold uppercase leading-tight tracking-[0.16em] text-white/40">
            {subjectsCount} {subjectsCount === 1 ? 'materia' : 'materias'}
          </span>
        </span>
        <ChevronRight
          size={15}
          strokeWidth={2}
          className="shrink-0 text-white/30"
        />
      </Link>
    </li>
  )
}

function DrawerFooter({ isAdmin, pathname, onClose }: DrawerFooterProps) {
  return (
    <div className="border-t border-white/5 px-3 pt-3 pb-[calc(0.75rem+var(--spacing-safe-bottom))]">
      <div className="mb-3 flex flex-col gap-1">
        {isAdmin ? (
          <DrawerUtilityLink
            href="/admin"
            label="Administración"
            eyebrow="Panel de gestión"
            Icon={Shield}
            active={pathname.startsWith('/admin')}
            onClose={onClose}
            prefetch={false}
          />
        ) : null}
        <DrawerUtilityLink
          href="/configurar"
          label="Configurar"
          eyebrow="Preferencias"
          Icon={SlidersHorizontal}
          active={pathname.startsWith('/configurar')}
          onClose={onClose}
          prefetch={false}
        />
      </div>
      <MapaDrawerLink active={pathname.startsWith('/mapa')} onClose={onClose} />
      <DrawerBrandFooter />
    </div>
  )
}

function DrawerUtilityLink({
  href,
  label,
  eyebrow,
  Icon,
  active,
  onClose,
  prefetch,
}: DrawerUtilityLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClose}
      prefetch={prefetch}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
        active ? 'bg-white/5' : 'hover:bg-white/5',
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white/[0.04] text-white/70">
        <Icon size={16} strokeWidth={2} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-bold leading-tight text-white">
          {label}
        </span>
        <span className="mt-0.5 text-[10px] font-bold uppercase leading-tight tracking-[0.16em] text-white/40">
          {eyebrow}
        </span>
      </span>
      <ChevronRight
        size={15}
        strokeWidth={2}
        className="shrink-0 text-white/30"
      />
    </Link>
  )
}

function MapaDrawerLink({
  active,
  onClose,
}: {
  active: boolean
  onClose: () => void
}) {
  return (
    <Link
      href="/mapa"
      onClick={onClose}
      className={cn(
        'group flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-[background-color,border-color] duration-150 ease-out',
        active
          ? 'border-amber-400/35 bg-amber-400/10'
          : 'border-amber-400/15 bg-gradient-to-r from-amber-500/10 to-orange-500/5 hover:border-amber-400/30 hover:bg-amber-500/12',
      )}
    >
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_0_12px_rgba(245,158,11,0.18)]">
          <Map size={16} strokeWidth={2.2} />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-bold leading-tight text-white">
            Mapa de correlativas
          </span>
          <span className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/42">
            Recorrido interactivo
          </span>
        </div>
      </div>
      <ChevronRight
        size={15}
        strokeWidth={2}
        className="shrink-0 text-white/28 transition-[color,translate] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-white/56"
      />
    </Link>
  )
}

function DrawerBrandFooter() {
  return (
    <div className="mt-3 flex items-center px-2">
      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">
        {APP_NAME} · FCYT · UADER
      </span>
    </div>
  )
}
