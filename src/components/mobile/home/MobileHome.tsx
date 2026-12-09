'use client'

import Link from 'next/link'
import { useReducer, useState, type ReactNode } from 'react'
import {
  CalendarDays,
  SlidersHorizontal,
  ArrowRight,
  ChevronUp,
} from 'lucide-react'
import {
  MobileShell,
  type MobileShellDrawerYear,
} from '@/components/mobile/shell/MobileShell'
import { YearCarousel } from './YearCarousel'
import { AgendaCard } from '@/components/mobile/agenda/AgendaCard'
import {
  HomeLatestApuntes,
  type HomeLatestApunte,
} from '@/components/home/HomeLatestApuntes'
import { AdminControls } from '@/components/admin/AdminControls'
import { AddYearButton } from '@/components/admin/HomeAdminOverlay'
import { MobileEventDetailSheet } from '@/components/mobile/calendar/MobileEventDetailSheet'
import {
  MobileCalendar,
  type MobileCalendarEvent,
} from '@/components/mobile/calendar/MobileCalendar'
import type { RelatedApunteLink } from '@/components/events/RelatedApunteLinks'
import { Mascot } from '@/components/ui/Mascot'
import { ActivePeriodosNotice } from '@/components/calendar/ActivePeriodosNotice'
import { getActivePeriodos } from '@/lib/periodos'
import { todayKeyAR } from '@/lib/utils'
import { APP_NAME } from '@/lib/brand'
import { usePreferences } from '@/hooks/usePreferences'
import { NosotrosModal } from '@/components/ui/NosotrosModal'
import { InstallPWAHeroButton } from '@/components/pwa/InstallPWA'
import {
  isCommissionVisible,
  isSubjectVisible,
  isYearVisible,
  type UserPreferences,
} from '@/lib/preferences'
import type { CommissionOption } from '@/lib/commission-preferences'
import type { SubjectLinkDTO } from '@/lib/subjectLinks'
import type { HomeCalendarPageEvent } from '@/lib/domain/home-page-adapters'
import type { PeriodoCalendario } from '@/lib/periodos'
import { isHomeCalendarEventVisible } from '@/components/home/HomeGlobalCalendar.utils'

interface CalendarState {
  open: boolean
  selectedDate: Date | null
}

type CalendarAction = { type: 'toggle' } | { type: 'select'; date: Date | null }

function calendarReducer(
  state: CalendarState,
  action: CalendarAction,
): CalendarState {
  if (action.type === 'toggle') return { open: !state.open, selectedDate: null }
  return { ...state, selectedDate: action.date }
}

const EMPTY_PERIODOS: readonly PeriodoCalendario[] = []

interface CareerForMobile {
  nombre: string
  descripcion: string | null
  years: Array<{
    id: string
    slug: string
    nombre: string
    color?: string | null
    orden: number
    subjects: Array<{
      id: string
      slug: string
      nombre: string
      descripcion: string | null
      links: SubjectLinkDTO[]
      commissions: CommissionOption[]
    }>
  }>
}

interface TipoEvento {
  id: string
  nombre: string
}

interface UpcomingEvent {
  id: string
  titulo: string
  descripcion: string | null
  fecha: string
  hora: string | null
  tipo: string
  tipoId: string
  subjectId: string
  subjectSlug: string
  subjectNombre: string
  yearId: string | null
  yearSlug: string | null
  commissionId: string | null
  commissionSlug: string | null
  commissionNombre: string | null
  apuntes?: RelatedApunteLink[]
}

export function MobileHome({
  career,
  initialPrefs,
  upcomingEvents,
  tiposEvento,
  calendarEvents,
  latestApuntes,
  hasAnyNotes,
  periodos = EMPTY_PERIODOS,
  desktopSidebar,
  desktopTopbar,
  desktopCalendar,
  desktopYears,
}: {
  desktopSidebar?: ReactNode
  desktopTopbar?: ReactNode
  desktopCalendar?: ReactNode
  desktopYears?: ReactNode
  career: CareerForMobile
  initialPrefs: UserPreferences | null
  upcomingEvents: UpcomingEvent[]
  tiposEvento: readonly TipoEvento[]
  calendarEvents: readonly HomeCalendarPageEvent[]
  latestApuntes: readonly HomeLatestApunte[]
  hasAnyNotes: boolean
  periodos?: readonly PeriodoCalendario[]
}) {
  const [detailEvent, setDetailEvent] = useState<MobileCalendarEvent | null>(
    null,
  )
  const [calendar, dispatchCalendar] = useReducer(calendarReducer, {
    open: false,
    selectedDate: null,
  })
  const calendarOpen = calendar.open
  const [isAboutOpen, setIsAboutOpen] = useState(false)
  const { prefs, isHydrated } = usePreferences(initialPrefs)
  const shouldWaitForStoredPrefs = !isHydrated && initialPrefs === null
  const effectivePrefs = isHydrated ? prefs : initialPrefs
  const hasConfiguredSubjects = effectivePrefs !== null

  if (shouldWaitForStoredPrefs && !desktopSidebar) {
    return (
      <MobileShell
        title={APP_NAME}
        subtitle={career.nombre}
        drawerYears={[]}
        careerName={career.nombre}
      >
        <MobileHomeSkeleton />
      </MobileShell>
    )
  }

  const visibleYears = career.years.flatMap((year) => {
    if (!isYearVisible(year.slug, effectivePrefs)) return []
    return [
      {
        ...year,
        subjects: year.subjects.filter((subject) =>
          isSubjectVisible(year.slug, subject.slug, effectivePrefs),
        ),
      },
    ]
  })

  const filteredUpcomingEvents = hasConfiguredSubjects
    ? upcomingEvents
        .filter((e) => {
          if (!e.yearSlug) return false
          if (!isYearVisible(e.yearSlug, effectivePrefs)) return false
          if (!isSubjectVisible(e.yearSlug, e.subjectSlug, effectivePrefs))
            return false
          if (!e.commissionSlug) return true
          return isCommissionVisible(
            e.yearSlug,
            e.subjectSlug,
            e.commissionSlug,
            effectivePrefs,
          )
        })
        .slice(0, 6)
    : []

  const visibleCalendarEvents = hasConfiguredSubjects
    ? calendarEvents.filter((event) =>
        isHomeCalendarEventVisible(event, effectivePrefs),
      )
    : []

  const uniqueSubjectsInEvents = new Set(
    filteredUpcomingEvents.map((e) => e.subjectId),
  ).size

  const totalSubjects = visibleYears.reduce(
    (acc, y) => acc + y.subjects.length,
    0,
  )
  const isConfigured = totalSubjects > 0

  // El menú siempre ofrece todos los años; el propio menú destaca las materias elegidas.
  const drawerYears: MobileShellDrawerYear[] = career.years.map((y) => ({
    slug: y.slug,
    nombre: y.nombre,
    color: y.color,
    subjectsCount: y.subjects.length,
    orden: y.orden,
    subjects: y.subjects,
  }))

  const agendaIdBySubjectId = new Map(
    calendarEvents.map((event) => [event.subjectId, event.agendaId] as const),
  )

  const modalSubjects = visibleYears.flatMap((year) =>
    year.subjects.flatMap((subject) => {
      const agendaId = agendaIdBySubjectId.get(subject.id)
      if (!agendaId) return []

      return [
        {
          id: subject.id,
          slug: subject.slug,
          nombre: subject.nombre,
          agendaId,
          commissions: subject.commissions,
        },
      ]
    }),
  )

  const openEventDetail = (event: UpcomingEvent) => {
    setDetailEvent({
      id: event.id,
      titulo: event.titulo,
      tituloOriginal: event.titulo,
      fecha: event.fecha,
      hora: event.hora,
      tipo: event.tipo,
      tipoId: event.tipoId,
      descripcion: event.descripcion,
      subjectId: event.subjectId,
      subjectSlug: event.subjectSlug,
      materiaNombre: event.subjectNombre,
      yearId: event.yearId ?? undefined,
      yearSlug: event.yearSlug ?? undefined,
      commissionId: event.commissionId,
      commissionSlug: event.commissionSlug,
      commissionNombre: event.commissionNombre,
      apuntes: event.apuntes,
    })
  }

  return (
    <MobileShell
      title={APP_NAME}
      subtitle={career.nombre}
      drawerYears={drawerYears}
      careerName={career.nombre}
      desktop={
        desktopSidebar
          ? { sidebar: desktopSidebar, topbar: desktopTopbar }
          : undefined
      }
    >
      {shouldWaitForStoredPrefs ? (
        <div className="lg:hidden">
          <MobileHomeSkeleton />
        </div>
      ) : null}
      <div
        className={
          shouldWaitForStoredPrefs
            ? 'hidden flex-col gap-7 lg:flex lg:gap-10'
            : 'flex flex-col gap-7 lg:gap-10'
        }
      >
        {/* HERO */}
        <section className="px-[18px] pt-4 lg:hidden">
          <div className="relative overflow-hidden rounded-[24px] border border-white/6 bg-[linear-gradient(135deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] px-5 py-4">
            <div className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-orange-400/12 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-10 left-0 size-24 rounded-full bg-amber-200/8 blur-2xl" />
            <div className="relative min-h-[136px] pr-1 pb-12">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40 shrink-0">
                    CARRERA
                  </p>
                  {career.descripcion && (
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/25 truncate">
                      {career.descripcion}
                    </p>
                  )}
                </div>
                {desktopSidebar ? (
                  <p role="heading" aria-level={1} className="mt-2 text-2xl font-black tracking-tight text-white leading-tight">
                    {career.nombre}
                  </p>
                ) : (
                  <h1 className="mt-2 text-2xl font-black tracking-tight text-white leading-tight">
                    {career.nombre}
                  </h1>
                )}
              </div>
              <div className="absolute bottom-[-14px] left-0 right-[-6px] flex items-center justify-between pointer-events-none">
                <div className="pointer-events-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAboutOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/8 bg-white/5 px-4 py-2 text-sm font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    Nosotros
                  </button>
                  <InstallPWAHeroButton />
                </div>
                <div className="pointer-events-auto">
                  <Mascot size={74} className="opacity-95" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {desktopSidebar ? (
          <section className="hidden items-start justify-between gap-6 px-1 pt-2 lg:flex">
            <div className="min-w-0">
              <h1 className="text-5xl font-bold tracking-tight text-white">
                {career.nombre}
              </h1>
              <p className="mt-4 text-base font-medium text-white/50">
                {career.descripcion}
              </p>
              <button
                type="button"
                onClick={() => setIsAboutOpen(true)}
                className="mt-4 inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-white/70 transition-colors duration-150 ease-out hover:text-white"
              >
                Nosotros
              </button>
            </div>
            <div className="shrink-0">
              <Mascot size={72} />
            </div>
          </section>
        ) : null}
        {desktopCalendar ? (
          <div className="hidden lg:block">{desktopCalendar}</div>
        ) : null}
        {isConfigured ? (
          <>
            {/* PRÓXIMOS EVENTOS */}
            <section className="flex flex-col gap-3 lg:hidden">
              <div className="flex flex-col items-start gap-3 px-[18px]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
                    Agenda
                  </p>
                  <h2 className="mt-1 text-lg font-black text-white">
                    {calendar.selectedDate ? 'Eventos del día' : 'Próximos eventos'}
                  </h2>
                  {!calendar.selectedDate && uniqueSubjectsInEvents > 0 ? (
                    <p className="mt-0.5 text-xs font-medium text-white/45">
                      de {uniqueSubjectsInEvents} {uniqueSubjectsInEvents === 1 ? 'materia' : 'materias'}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  aria-expanded={calendarOpen}
                  aria-controls="home-mobile-calendar"
                  onClick={() => dispatchCalendar({ type: 'toggle' })}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/85 transition-[background-color,transform] duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 motion-safe:active:scale-[0.97]"
                >
                  <CalendarDays
                    className="size-4 text-white/60"
                    aria-hidden="true"
                  />
                  {calendarOpen ? 'Ocultar calendario' : 'Ver calendario'}
                  {calendarOpen ? (
                    <ChevronUp
                      className="size-3.5 text-white/50"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              </div>
              <div id="home-mobile-calendar" hidden={!calendarOpen}>
                {calendarOpen ? (
                  <MobileCalendar
                    events={visibleCalendarEvents}
                    periodos={periodos}
                    selectedDate={calendar.selectedDate}
                    onSelectedDateChange={(date) =>
                      dispatchCalendar({ type: 'select', date })
                    }
                    accent="var(--color-primary)"
                    tiposEvento={tiposEvento}
                    subjects={modalSubjects}
                  />
                ) : null}
              </div>
              <div
                hidden={calendar.selectedDate !== null}
                className="px-[18px] flex flex-col gap-2.5"
              >
                {!hasConfiguredSubjects ? (
                  <ConfigureAgendaNotice />
                ) : filteredUpcomingEvents.length === 0 ? (
                  <EmptyAgenda periodos={periodos} />
                ) : (
                  filteredUpcomingEvents.map((e) => (
                    <AgendaCard
                      key={e.id}
                      fecha={e.fecha}
                      hora={e.hora}
                      tipo={e.tipo}
                      titulo={e.titulo}
                      materia={e.subjectNombre}
                      apuntes={e.apuntes}
                      onClick={() => openEventDetail(e)}
                    />
                  ))
                )}
              </div>
            </section>
          </>
        ) : (
          /* CONFIGURATION CTA CARD */
          <section className="px-[18px] lg:hidden">
            <Link
              href="/configurar"
              prefetch={false}
              className="relative block group overflow-hidden rounded-[24px] border border-white/6 bg-[linear-gradient(135deg,rgba(255,255,255,0.05),rgba(255,255,255,0.01))] hover:bg-[linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-6 text-center cursor-pointer transition-[background-color,border-color] duration-200 ease-out"
            >
              <div className="pointer-events-none absolute -right-6 -bottom-6 size-20 rounded-full bg-primary/10 blur-2xl group-hover:bg-primary/15 transition-colors duration-300" />
              <div className="pointer-events-none absolute -left-10 -top-10 size-24 rounded-full bg-white/5 blur-2xl" />

              <div className="relative flex flex-col items-center gap-4">
                <h3 className="text-base font-bold text-white/90 leading-snug max-w-[280px] mx-auto transition-colors group-hover:text-white">
                  Configurá qué materias querés visualizar en el inicio
                </h3>

                <div className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/5 px-4 py-2 text-xs font-semibold text-white/70 group-hover:bg-white/10 group-hover:text-white transition-colors duration-150 ease-out">
                  <span>Configurar inicio</span>
                  <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          </section>
        )}

        {isConfigured || desktopSidebar ? (
          <HomeLatestApuntes
            variant={desktopSidebar ? 'responsive' : 'mobile'}
            initialPrefs={initialPrefs}
            notes={latestApuntes}
            hasAnyNotes={hasAnyNotes}
          />
        ) : null}
        {desktopYears ? (
          <section className="hidden space-y-5 lg:block">
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">
              MATERIAS POR AÑO
            </p>
            <div>{desktopYears}</div>
          </section>
        ) : null}
        {/* CAROUSEL */}
        <section className="flex flex-col gap-3 lg:hidden">
          <div className="px-[18px] flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
                Nivel
              </p>
              <h2 className="mt-1 text-lg font-black text-white">
                Años académicos
              </h2>
            </div>
            <AdminControls requireGlobal noWrapper>
              <AddYearButton />
            </AdminControls>
          </div>
          <YearCarousel years={career.years} />
        </section>
      </div>
      <MobileEventDetailSheet
        event={detailEvent}
        open={Boolean(detailEvent)}
        onClose={() => setDetailEvent(null)}
        yearId={detailEvent?.yearId}
        yearSlug={detailEvent?.yearSlug}
        subjectSlug={detailEvent?.subjectSlug}
        tiposEvento={tiposEvento}
        subjects={modalSubjects}
      />
      <NosotrosModal open={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
    </MobileShell>
  )
}

function MobileHomeSkeleton() {
  return (
    <div className="flex flex-col gap-7 px-[18px] pt-4" aria-hidden="true">
      {/* Hero skeleton */}
      <section>
        <div className="h-3 w-20 animate-pulse rounded bg-white/[0.06]" />
        <div className="mt-3 h-8 w-4/5 animate-pulse rounded bg-white/[0.06]" />
        <div className="mt-4 h-4 w-full animate-pulse rounded bg-white/[0.06]" />
        <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-white/[0.06]" />
      </section>
      {/* Agenda skeleton */}
      <section className="flex flex-col gap-3">
        <div className="h-3 w-16 animate-pulse rounded bg-white/[0.06]" />
        <div className="flex flex-col gap-2.5">
          <div className="h-[76px] animate-pulse rounded-lg border border-white/5 bg-[#1a1a1a]" />
          <div className="h-[76px] animate-pulse rounded-lg border border-white/5 bg-[#1a1a1a]" />
        </div>
      </section>
    </div>
  )
}

function EmptyAgenda({ periodos }: { periodos?: readonly PeriodoCalendario[] }) {
  const todayKey = todayKeyAR()
  if (getActivePeriodos(periodos, todayKey).length > 0) {
    return <ActivePeriodosNotice periodos={periodos} todayKey={todayKey} />
  }

  return (
    <div className="animate-[fade_150ms_ease] bg-[#1a1a1a] border border-dashed border-white/10 rounded-lg p-4 text-sm text-white/45 text-center">
      Por ahora no hay eventos próximos.
    </div>
  )
}

function ConfigureAgendaNotice() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-white/10 bg-[#1a1a1a] p-4">
      <span className="inline-flex size-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-white/70">
        <CalendarDays className="size-4" />
      </span>
      <div className="space-y-1">
        <h3 className="text-base font-black text-white">
          Configurá tus materias
        </h3>
        <p className="text-sm leading-relaxed text-white/55">
          Elegí qué años, materias y comisiones querés seguir para ver tus
          fechas acá.
        </p>
      </div>
      <Link
        href="/configurar"
        prefetch={false}
        className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
      >
        <SlidersHorizontal className="size-4" />
        Configurar
      </Link>
    </div>
  )
}
