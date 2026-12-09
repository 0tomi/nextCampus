'use client'

import { useRef, useState, useMemo } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin, { type DateClickArg } from '@fullcalendar/interaction'
import { DarkCard } from '@/components/ui/DarkCard'
import { cn, formatDayMonth, slugify } from '@/lib/utils'
import type { RelatedApunteLink } from '@/components/events/RelatedApunteLinks'
import { PERIODO_TONE_BG, PERIODO_TONE_SOLID, type PeriodoCalendario, type PeriodoTone } from '@/lib/periodos'
import { EVENT_TONE_CALENDAR_CLASSES, getEventTone } from '@/lib/eventTones'

type EventCalendarDateInput = string | Date

export interface EventCalendarEvent {
  id?: string
  title?: string
  titulo?: string
  date?: EventCalendarDateInput
  fecha?: EventCalendarDateInput
  /** Hora opcional "HH:mm" | null. null = evento sin hora definida. */
  hora?: string | null
  start?: EventCalendarDateInput
  end?: EventCalendarDateInput
  allDay?: boolean
  type?: string | null
  tipo?: string | null
  tipoId?: string
  classNames?: string | string[]
  yearSlug?: string
  subjectSlug?: string
  subjectId?: string
  materiaNombre?: string
  descripcion?: string | null
  tituloOriginal?: string
  commissionId?: string | null
  commissionSlug?: string | null
  commissionNombre?: string | null
  apuntes?: RelatedApunteLink[]
  /** Autor del evento, para gatear edición/eliminación por propiedad. */
  createdByUserId?: string | null
}

interface EventCalendarProps {
  events?: readonly EventCalendarEvent[]
  /** Períodos académicos (mesas, suspensiones): pintan el fondo de los días. */
  periodos?: readonly PeriodoCalendario[]
  emptyMessage?: string
  className?: string
  dayMaxEvents?: number
  /** Habilita drag-and-drop y dateClick para el admin. Anónimos siempre read-only. */
  editable?: boolean
  /** Callback cuando se arrastra un evento a otra fecha. Recibe el día destino como "YYYY-MM-DD". Si retorna false o lanza, el drag se revierte. */
  onEventDrop?: (id: string, nuevaFechaKey: string) => Promise<boolean>
  /** Callback cuando el admin hace clic en un día vacío. */
  onDateClick?: (fecha: string) => void
  /** Callback cuando se hace clic en un evento. */
  onEventClick?: (event: EventCalendarEvent) => void
  /** Callback cuando se hace clic en un día pintado por un período. */
  onPeriodoClick?: (periodo: PeriodoCalendario) => void
}

const EMPTY_PERIODOS: readonly PeriodoCalendario[] = []

const PERIODO_EVENT_ID_PREFIX = 'periodo-'

// "YYYY-MM-DD" + 1 día. FullCalendar trata `end` como exclusivo, así que para
// pintar hasta fechaFin inclusive hay que pasar el día siguiente.
function nextDayKey(key: string): string {
  const date = new Date(`${key}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, 10)
}

const EMPTY_EVENTS: readonly EventCalendarEvent[] = []

function toClassNames(classNames?: string | string[]): string[] {
  if (Array.isArray(classNames)) {
    return classNames.filter(Boolean)
  }

  if (typeof classNames === 'string') {
    return classNames.split(/\s+/).filter(Boolean)
  }

  return []
}

function resolveEventClassNames(event: EventCalendarEvent): string[] {
  const customClassNames = toClassNames(event.classNames)
  if (customClassNames.length > 0) return customClassNames

  const tone = getEventTone(event.type ?? event.tipo)
  return [tone ? EVENT_TONE_CALENDAR_CLASSES[tone] : 'fc-event-tone-slate']
}

function buildEventId(
  event: EventCalendarEvent,
  index: number,
  title: string,
  dateValue: EventCalendarDateInput,
): string {
  if (event.id) return event.id

  const serializedDate =
    typeof dateValue === 'string' ? dateValue : dateValue.toISOString()

  return `event-${index}-${slugify(title) || 'sin-titulo'}-${serializedDate}`
}

function buildDayKey(dateValue: EventCalendarDateInput): string {
  if (typeof dateValue === 'string') {
    return dateValue.slice(0, 10)
  }

  return dateValue.toISOString().slice(0, 10)
}

type EventContentInfo = { event: { title: string; display?: string; classNames?: readonly string[] } }

/** Background periods only tint the day cell; drawing a chip would cover the day number. */
export function isBackgroundPeriodo(info: EventContentInfo) {
  return info.event.display === 'background' || (info.event.classNames ?? []).includes('fc-bg-periodo')
}

export function renderEventContent(info: EventContentInfo) {
  if (isBackgroundPeriodo(info)) return null
  return (
    <div className="fc-event-chip">
      <span className="fc-event-chip__viewport">
        <span className="fc-event-chip__track">
          <span className="fc-event-chip__title">{info.event.title}</span>
          <span
            aria-hidden="true"
            className="fc-event-chip__title fc-event-chip__title--duplicate"
          >
            {info.event.title}
          </span>
        </span>
      </span>
    </div>
  )
}

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const

function formatMonthYearTitle(date: Date): string {
  const monthName = MONTH_NAMES_ES[date.getMonth()]
  const year = date.getFullYear()
  return `${monthName} ${year}`
}

export function EventCalendar({
  events = EMPTY_EVENTS,
  periodos = EMPTY_PERIODOS,
  emptyMessage = 'Sin eventos cargados por ahora.',
  className,
  dayMaxEvents = 3,
  editable = false,
  onEventDrop,
  onDateClick,
  onEventClick,
  onPeriodoClick,
}: EventCalendarProps) {
  const calendarRef = useRef<FullCalendar>(null)
  const [currentTitle, setCurrentTitle] = useState('')
  const [currentMonthKey, setCurrentMonthKey] = useState('')

  function handleEventDrop(info: { event: { id: string; startStr: string }; revert: () => void }) {
    if (!onEventDrop) {
      info.revert()
      return
    }
    // `startStr` de un evento all-day es "YYYY-MM-DD" (sin zona horaria). Lo usamos
    // como día destino para no reintroducir el off-by-one que evitamos en todo el resto.
    const nuevaFechaKey = info.event.startStr.slice(0, 10)
    void (async () => {
      try {
        const ok = await onEventDrop(info.event.id, nuevaFechaKey)
        if (!ok) info.revert()
      } catch {
        info.revert()
      }
    })()
  }

  function handleDateClick(info: DateClickArg) {
    onDateClick?.(info.dateStr)
  }

  const currentMonthEventsCount = useMemo(() => {
    if (!currentMonthKey) return 0
    return events.filter((event) => {
      const title = (event.title ?? event.titulo ?? '').trim()
      const startValue = event.start ?? event.date ?? event.fecha
      if (!title || !startValue) return false
      const dayKey = buildDayKey(startValue)
      return dayKey.startsWith(currentMonthKey)
    }).length
  }, [events, currentMonthKey])

  const eventCountByDay = events.reduce<Record<string, number>>((acc, event) => {
    const startValue = event.start ?? event.date ?? event.fecha
    const title = (event.title ?? event.titulo ?? '').trim()

    if (!startValue || !title) {
      return acc
    }

    const dayKey = buildDayKey(startValue)
    acc[dayKey] = (acc[dayKey] ?? 0) + 1
    return acc
  }, {})

  const calendarEvents = events.flatMap((event, index) => {
    const title = (event.title ?? event.titulo ?? '').trim()
    const startValue = event.start ?? event.date ?? event.fecha
    const usesExplicitStart = event.start !== undefined

    if (!title || !startValue) {
      return []
    }

    return [
      {
        id: buildEventId(event, index, title, startValue),
        title,
        classNames: [
          ...resolveEventClassNames(event),
          (eventCountByDay[buildDayKey(startValue)] ?? 0) === 1
            ? 'fc-event-single'
            : 'fc-event-multi',
        ],
        start: startValue,
        end: event.end,
        allDay: usesExplicitStart ? event.allDay : event.allDay ?? true,
      },
    ]
  })

  // Períodos como "background events" de FullCalendar: pintan el fondo del día
  // y no compiten con las pastillas (quedan por debajo, no cuentan para "+más").
  const periodoEvents = periodos.map((periodo) => ({
    id: `${PERIODO_EVENT_ID_PREFIX}${periodo.id}`,
    title: periodo.titulo,
    start: periodo.fechaInicio,
    end: nextDayKey(periodo.fechaFin),
    allDay: true,
    display: 'background' as const,
    // El color va inline (FullCalendar lo aplica como style en el bg event;
    // una clase CSS no podría pisarlo). La clase solo ajusta opacidad/cursor.
    backgroundColor: PERIODO_TONE_BG[periodo.categoria.tone as PeriodoTone] || PERIODO_TONE_BG.sky,
    classNames: ['fc-bg-periodo'],
  }))

  const allCalendarEvents = [...periodoEvents, ...calendarEvents]

  // Leyenda: los períodos que tocan el mes visible.
  const monthPeriodos = currentMonthKey
    ? periodos.filter(
        (periodo) =>
          periodo.fechaInicio.slice(0, 7) <= currentMonthKey &&
          currentMonthKey <= periodo.fechaFin.slice(0, 7),
      )
    : []

  return (
    <DarkCard className={cn('overflow-hidden p-4 sm:p-6', className, editable && 'calendar-editable')}>
      {calendarEvents.length === 0 ? (
        <p className="mb-4 text-sm text-white/54">{emptyMessage}</p>
      ) : null}

      <div className="fc">
        <div className="fc-header-toolbar fc-toolbar mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="fc-toolbar-chunk flex items-center gap-1.5">
            <div className="fc-button-group inline-flex">
              <button
                type="button"
                aria-label="Mes anterior"
                title="Mes anterior"
                onClick={() => calendarRef.current?.getApi().prev()}
                className="fc-button fc-button-primary inline-flex cursor-pointer items-center justify-center border border-white/10 bg-surface-3 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:border-white/14 hover:bg-[#1f1f1f]"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Mes siguiente"
                title="Mes siguiente"
                onClick={() => calendarRef.current?.getApi().next()}
                className="fc-button fc-button-primary inline-flex cursor-pointer items-center justify-center border border-l-0 border-white/10 bg-surface-3 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:border-white/14 hover:bg-[#1f1f1f]"
              >
                →
              </button>
            </div>
            <button
              type="button"
              onClick={() => calendarRef.current?.getApi().today()}
              className="fc-button fc-button-primary inline-flex cursor-pointer items-center justify-center border border-white/10 bg-surface-3 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:border-white/14 hover:bg-[#1f1f1f]"
            >
              Hoy
            </button>
          </div>

          <div className="fc-toolbar-chunk flex flex-wrap items-center justify-center gap-2.5">
            <h2 className="fc-toolbar-title font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              <span>{currentTitle}</span>
              {currentMonthEventsCount > 0 ? (
                <>
                  <span className="text-white/40 font-semibold"> - </span>
                  <span className="text-yellow-400">
                    {currentMonthEventsCount === 1
                      ? '1 evento'
                      : `${currentMonthEventsCount} eventos`}
                  </span>
                </>
              ) : null}
            </h2>
          </div>

          <div className="fc-toolbar-chunk hidden w-[110px] sm:block" />
        </div>
      </div>

      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={false}
        events={allCalendarEvents}
        locale="es"
        firstDay={1}
        height="auto"
        fixedWeekCount={false}
        showNonCurrentDates={false}
        displayEventTime={false}
        dayMaxEvents={dayMaxEvents}
        moreLinkContent={(args) => `+${args.num} más`}
        editable={editable}
        eventStartEditable={editable}
        eventDrop={editable ? handleEventDrop : undefined}
        datesSet={(dateInfo) => {
          const start = dateInfo.view.currentStart ?? dateInfo.start
          setCurrentTitle(formatMonthYearTitle(start))
          const year = start.getFullYear()
          const month = String(start.getMonth() + 1).padStart(2, '0')
          setCurrentMonthKey(`${year}-${month}`)
        }}
        eventDidMount={(info) => {
          info.el.setAttribute('title', info.event.title)
        }}
        eventContent={renderEventContent}
        dateClick={editable ? handleDateClick : undefined}
        eventClick={(info) => {
          const clickedId = info.event.id
          if (clickedId.startsWith(PERIODO_EVENT_ID_PREFIX)) {
            const periodoId = clickedId.slice(PERIODO_EVENT_ID_PREFIX.length)
            const periodo = periodos.find((p) => p.id === periodoId)
            if (periodo && onPeriodoClick) onPeriodoClick(periodo)
            return
          }
          const originalEvent = events.find((e, idx) => {
            const startVal = e.start ?? e.date ?? e.fecha
            const titleVal = e.title ?? e.titulo ?? ''
            if (!startVal || !titleVal.trim()) return false

            const eventId = buildEventId(e, idx, titleVal, startVal)
            return eventId === clickedId || e.id === clickedId
          })
          if (originalEvent && onEventClick) {
            onEventClick(originalEvent)
          }
        }}
      />

      {monthPeriodos.length > 0 ? (
        <PeriodosLegend periodos={monthPeriodos} onPeriodoClick={onPeriodoClick} />
      ) : null}
    </DarkCard>
  )
}

function PeriodosLegend({
  periodos,
  onPeriodoClick,
}: {
  periodos: readonly PeriodoCalendario[]
  onPeriodoClick?: (periodo: PeriodoCalendario) => void
}) {
  return (
    <ul aria-label="Períodos del mes" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/6 pt-4">
      {periodos.map((periodo) => {
        const tone = (periodo.categoria.tone as PeriodoTone) in PERIODO_TONE_SOLID ? (periodo.categoria.tone as PeriodoTone) : 'sky'
        const content = (
          <>
            <span
              aria-hidden
              className="size-3 shrink-0 rounded-sm"
              style={{ backgroundColor: PERIODO_TONE_BG[tone], boxShadow: `inset 0 0 0 1px ${PERIODO_TONE_SOLID[tone]}` }}
            />
            <span className="truncate">{periodo.titulo}</span>
            <span className="shrink-0 text-white/40">
              {formatDayMonth(periodo.fechaInicio)}
              {periodo.fechaFin !== periodo.fechaInicio ? ` – ${formatDayMonth(periodo.fechaFin)}` : ''}
            </span>
          </>
        )

        return (
          <li key={periodo.id} className="min-w-0">
            {onPeriodoClick ? (
              <button
                type="button"
                onClick={() => onPeriodoClick(periodo)}
                className="inline-flex min-h-8 max-w-full cursor-pointer items-center gap-2 text-xs font-semibold text-white/70 transition-colors duration-150 ease-out hover:text-white"
              >
                {content}
              </button>
            ) : (
              <span className="inline-flex min-h-8 max-w-full items-center gap-2 text-xs font-semibold text-white/70">{content}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
