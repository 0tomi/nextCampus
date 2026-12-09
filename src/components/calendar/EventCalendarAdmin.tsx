'use client'

import { useState, useCallback } from 'react'
import { EventCalendar, type EventCalendarEvent } from './EventCalendar'
import { EventModal } from '@/components/admin/EventModal'
import { PeriodoLegend } from './PeriodoLegend'
import { PeriodoDetailSheet } from './PeriodoDetailSheet'
import { useAdminAccess } from '@/components/admin/adminAccess'
import { EventDetailSheet } from '@/components/events/EventDetailSheet'
import { updateEventoFechaAction } from '@/app/admin/actions/eventos'
import { cn } from '@/lib/utils'
import type { CommissionOption } from '@/lib/commission-preferences'
import type { PeriodoCalendario } from '@/lib/periodos'

interface TipoEvento {
  id: string
  nombre: string
}

const EMPTY_PERIODOS: readonly PeriodoCalendario[] = []

interface EventCalendarAdminProps {
  events: readonly EventCalendarEvent[]
  periodos?: readonly PeriodoCalendario[]
  showPeriodControls?: boolean
  emptyMessage?: string
  className?: string
  dayMaxEvents?: number
  agendaId?: string
  subjectId?: string
  subjectSlug?: string
  yearId?: string
  yearSlug?: string
  commissionSlug?: string
  tiposEvento: TipoEvento[]
  categoriasDisponibles?: Array<{ id: string; nombre: string }>
  subjects?: readonly {
    id: string
    slug: string
    nombre: string
    agendaId: string
    commissions: readonly CommissionOption[]
    categoriasDisponibles?: Array<{ id: string; nombre: string }>
  }[]
  commissions?: readonly CommissionOption[]
  selectedEvent?: EventCalendarEvent | null
  setSelectedEvent?: (event: EventCalendarEvent | null) => void
  sheetOpen?: boolean
  setSheetOpen?: (open: boolean) => void
}

/**
 * Wrapper client que detecta si la sesión activa es de admin y, si lo es,
 * habilita el modo editable del calendario (drag-and-drop y clic en días).
 * Anónimos reciben el calendario en modo solo lectura, idéntico al actual.
 * ISR no se rompe porque esta detección ocurre en el cliente.
 */
export function EventCalendarAdmin({
  events,
  periodos = EMPTY_PERIODOS,
  showPeriodControls = true,
  emptyMessage,
  className,
  dayMaxEvents,
  agendaId = '',
  subjectId = '',
  subjectSlug = '',
  yearId,
  yearSlug,
  commissionSlug,
  tiposEvento,
  categoriasDisponibles,
  subjects,
  commissions,
  selectedEvent,
  setSelectedEvent,
  sheetOpen,
  setSheetOpen,
}: EventCalendarAdminProps) {
  const canEdit = useAdminAccess({ yearId, yearSlug }) ?? false
  const [eventModalOpen, setEventModalOpen] = useState(false)
  const [initialDate, setInitialDate] = useState<string | undefined>()
  const [selectedPeriodo, setSelectedPeriodo] = useState<PeriodoCalendario | null>(null)

  const [localSelectedEvent, setLocalSelectedEvent] = useState<EventCalendarEvent | null>(null)
  const [localSheetOpen, setLocalSheetOpen] = useState(false)

  const activeSelectedEvent = setSelectedEvent !== undefined ? selectedEvent : localSelectedEvent
  const activeSheetOpen = setSheetOpen !== undefined ? sheetOpen : localSheetOpen

  const setActiveSelectedEvent = setSelectedEvent ?? setLocalSelectedEvent
  const setActiveSheetOpen = setSheetOpen ?? setLocalSheetOpen

  const handleEventDrop = useCallback(
    async (id: string, nuevaFechaKey: string): Promise<boolean> => {
      try {
        const result = await updateEventoFechaAction(id, nuevaFechaKey)
        return result.ok
      } catch {
        return false
      }
    },
    [],
  )

  const handleDateClick = useCallback((fecha: string) => {
    // Convertir YYYY-MM-DD to YYYY-MM-DDTHH:mm for datetime-local
    const normalized = fecha.length === 10 ? `${fecha}T09:00` : fecha
    setInitialDate(normalized)
    setEventModalOpen(true)
  }, [])

  const handleEventClick = useCallback((event: EventCalendarEvent) => {
    setActiveSelectedEvent(event)
    setActiveSheetOpen(true)
  }, [setActiveSelectedEvent, setActiveSheetOpen])

  const closeEventDetail = useCallback(() => {
    setActiveSheetOpen(false)
    setActiveSelectedEvent(null)
  }, [setActiveSheetOpen, setActiveSelectedEvent])

  return (
    <div className="min-w-0">
      {showPeriodControls ? <CalendarPeriodControls periodos={periodos} className="mb-3 justify-between" /> : null}

      <EventCalendar
        events={events}
        periodos={periodos}
        emptyMessage={emptyMessage}
        className={className}
        dayMaxEvents={dayMaxEvents}
        editable={canEdit}
        onEventDrop={canEdit ? handleEventDrop : undefined}
        onDateClick={canEdit ? handleDateClick : undefined}
        onEventClick={handleEventClick}
        onPeriodoClick={setSelectedPeriodo}
      />

      <EventDetailSheet
        event={activeSelectedEvent ?? null}
        open={!!activeSheetOpen}
        onClose={closeEventDetail}
        yearId={yearId}
        yearSlug={yearSlug}
        subjectId={subjectId}
        subjectSlug={subjectSlug}
        commissionSlug={commissionSlug}
        agendaId={agendaId}
        tiposEvento={tiposEvento}
        categoriasDisponibles={categoriasDisponibles}
        subjects={subjects}
        commissions={commissions}
      />

      <CreateEventModal
        canEdit={canEdit}
        open={eventModalOpen}
        agendaId={agendaId}
        categoriasDisponibles={categoriasDisponibles}
        commissions={commissions}
        initialDate={initialDate}
        subjectId={subjectId}
        subjectSlug={subjectSlug}
        subjects={subjects}
        tiposEvento={tiposEvento}
        onClose={() => {
          setEventModalOpen(false)
          setInitialDate(undefined)
        }}
      />

      <PeriodoDetailSheet periodo={selectedPeriodo} onClose={() => setSelectedPeriodo(null)} />
    </div>
  )
}

// Solo muestra la leyenda de períodos del calendario. La gestión (alta, edición
// y baja) vive exclusivamente en la sección Calendario del panel, porque los
// períodos afectan a todo el campus.
function CalendarPeriodControls({
  periodos,
  className,
}: {
  periodos?: readonly PeriodoCalendario[]
  className?: string
}) {
  const activePeriodos = periodos ?? EMPTY_PERIODOS

  if (activePeriodos.length === 0) return null

  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      <PeriodoLegend periodos={activePeriodos} />
    </div>
  )
}

type EventModalSharedProps = Pick<
  EventCalendarAdminProps,
  'agendaId' | 'categoriasDisponibles' | 'commissions' | 'subjectSlug' | 'subjects' | 'tiposEvento'
>

function CreateEventModal({
  canEdit,
  initialDate,
  open,
  subjectId,
  onClose,
  ...modalProps
}: EventModalSharedProps & {
  canEdit: boolean
  initialDate?: string
  open: boolean
  subjectId: string
  onClose: () => void
}) {
  if (!canEdit) return null

  return (
    <EventModal
      key={initialDate || 'default'}
      open={open}
      onClose={onClose}
      subjectId={subjectId}
      initialDate={initialDate}
      {...modalProps}
    />
  )
}
