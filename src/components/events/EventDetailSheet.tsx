'use client'

import { useState, useTransition, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CalendarDays, Clock, ExternalLink, Pencil, Trash2, UserRound } from 'lucide-react'
import { deleteEvento } from '@/app/admin/actions/eventos'
import { useAdminAccess } from '@/components/admin/adminAccess'
import { EventModal } from '@/components/admin/EventModal'
import type { EventCalendarEvent } from '@/components/calendar/EventCalendar'
import { RelatedApunteLinks } from '@/components/events/RelatedApunteLinks'
import { AlertDialog } from '@/components/ui/AlertDialog'
import { SafeMarkdown } from '@/components/ui/SafeMarkdown'
import { Sheet } from '@/components/ui/Sheet'
import type { CommissionOption } from '@/lib/commission-preferences'
import { getEventToneStyle } from '@/lib/eventTones'
import { buildSubjectHref } from '@/lib/routes'
import { cn, formatEventDate } from '@/lib/utils'

type EventDetailItem = EventCalendarEvent & {
  yearId?: string
  createdByNombre?: string | null
}

interface TipoEvento {
  id: string
  nombre: string
}

interface EventModalSubject {
  id: string
  slug: string
  nombre: string
  agendaId: string
  commissions: readonly CommissionOption[]
  categoriasDisponibles?: Array<{ id: string; nombre: string }>
}

const EMPTY_TIPOS_EVENTO: readonly TipoEvento[] = []

interface EventDetailSheetProps {
  event: EventDetailItem | null
  open: boolean
  onClose: () => void
  /** Fallbacks used when the event itself does not carry its scope. */
  yearId?: string
  yearSlug?: string
  subjectId?: string
  subjectSlug?: string
  commissionSlug?: string
  agendaId?: string
  tiposEvento?: readonly TipoEvento[]
  categoriasDisponibles?: Array<{ id: string; nombre: string }>
  subjects?: readonly EventModalSubject[]
  commissions?: readonly CommissionOption[]
}

/**
 * Event detail shared by the desktop calendar and every mobile agenda: shows
 * the event, its related notes and description, and lets admins edit or delete
 * it when they own it (or can manage any contribution).
 */
export function EventDetailSheet({
  event,
  open,
  onClose,
  yearId,
  yearSlug,
  subjectId = '',
  subjectSlug = '',
  commissionSlug,
  agendaId = '',
  tiposEvento = EMPTY_TIPOS_EVENTO,
  categoriasDisponibles,
  subjects,
  commissions,
}: EventDetailSheetProps) {
  const router = useRouter()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleteError, setDeleteError] = useState<{ eventId: string; message: string } | null>(null)
  const [isDeleting, startDeleteTransition] = useTransition()

  const effectiveYearId = event?.yearId ?? yearId
  const effectiveYearSlug = event?.yearSlug ?? yearSlug
  const effectiveSubjectSlug = event?.subjectSlug ?? subjectSlug
  const hasAdminAccess =
    useAdminAccess({
      yearId: effectiveYearId,
      yearSlug: effectiveYearSlug,
      ownerUserId: event?.createdByUserId,
    }) ?? false
  const canDelete = Boolean(event?.id && hasAdminAccess)
  const canEdit =
    canDelete && Boolean(effectiveYearId || effectiveYearSlug) && tiposEvento.length > 0

  const subjectHref =
    event?.subjectSlug && effectiveYearSlug
      ? buildSubjectHref({
          yearSlug: effectiveYearSlug,
          subjectSlug: event.subjectSlug,
          commissionSlug: event.commissionSlug ?? commissionSlug,
        })
      : null

  const visibleDeleteError =
    deleteError && deleteError.eventId === event?.id ? deleteError.message : null

  const handleClose = () => {
    setDeleteError(null)
    onClose()
  }

  const handleConfirmDelete = () => {
    const eventId = event?.id
    if (!eventId) return
    setConfirmDeleteOpen(false)
    setDeleteError(null)
    startDeleteTransition(async () => {
      try {
        const formData = new FormData()
        formData.append('id', eventId)
        const result = await deleteEvento(formData)
        if (!result.ok) {
          // The sheet sits above toasts, so the error is shown inside it.
          setDeleteError({ eventId, message: result.error })
          router.refresh()
          return
        }
        handleClose()
        router.refresh()
        toast.success('Evento eliminado')
      } catch (err) {
        console.error(err)
        setDeleteError({ eventId, message: 'No pudimos eliminar el evento. Probá de nuevo.' })
      }
    })
  }

  return (
    <>
      <Sheet open={open && Boolean(event)} onClose={handleClose} title="Detalles del evento">
        {event ? (
          <div className="min-w-0 space-y-6 pb-3">
            <EventDetailHeader event={event} />
            <EventDetailRows event={event} subjectHref={subjectHref} />
            <EventRelatedApuntes event={event} />
            <EventDescription descripcion={event.descripcion} />
            {visibleDeleteError ? (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-sm font-semibold text-rose-200"
              >
                {visibleDeleteError}
              </p>
            ) : null}
            {canDelete ? (
              <EventAdminActions
                isDeleting={isDeleting}
                onEdit={canEdit ? () => setIsEditOpen(true) : undefined}
                onDelete={() => setConfirmDeleteOpen(true)}
              />
            ) : null}
          </div>
        ) : null}
      </Sheet>

      <AlertDialog
        open={canDelete && confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Eliminar evento"
        description="Esta acción no se puede deshacer. El evento se va a quitar del calendario para siempre."
        confirmText="Eliminar"
        variant="destructive"
      />

      {event && canEdit ? (
        <EventModal
          key={`edit-${event.id}`}
          open={isEditOpen}
          onClose={() => {
            setIsEditOpen(false)
            handleClose()
          }}
          agendaId={agendaId}
          subjectId={event.subjectId ?? subjectId}
          subjectSlug={effectiveSubjectSlug}
          tiposEvento={[...tiposEvento]}
          categoriasDisponibles={categoriasDisponibles}
          subjects={subjects}
          commissions={commissions}
          eventToEdit={{
            ...event,
            subjectSlug: effectiveSubjectSlug,
            tituloOriginal: getEventTitle(event),
          }}
        />
      ) : null}
    </>
  )
}

function getEventTitle(event: EventDetailItem): string {
  return event.tituloOriginal ?? event.title ?? event.titulo ?? ''
}

function getEventType(event: EventDetailItem): string | null {
  return event.tipo ?? event.type ?? null
}

// La fecha llega como "YYYY-MM-DD"; si viniera un Date (fallback de
// FullCalendar) tomamos su día en UTC, que es como se guardó.
function getEventDateKey(event: EventDetailItem): string | null {
  const value = event.fecha ?? event.start ?? event.date
  if (!value) return null
  return typeof value === 'string' ? value.slice(0, 10) : value.toISOString().slice(0, 10)
}

function EventDetailHeader({ event }: { event: EventDetailItem }) {
  const tipo = getEventType(event)
  const tone = getEventToneStyle(tipo)

  return (
    <div className="space-y-3">
      {tipo ? (
        <span
          className="inline-flex rounded border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em]"
          style={{ background: tone.bg, borderColor: tone.border, color: tone.text }}
        >
          {tipo}
        </span>
      ) : null}
      <h3 className="font-display text-2xl font-black leading-tight tracking-tight text-white">
        {getEventTitle(event)}
      </h3>
    </div>
  )
}

function EventDetailRows({
  event,
  subjectHref,
}: {
  event: EventDetailItem
  subjectHref: string | null
}) {
  const dateKey = getEventDateKey(event)

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 border-y border-white/6 py-4">
      {dateKey ? (
        <DetailRow
          icon={<CalendarDays className="size-4" />}
          label="Fecha"
          value={formatEventDate(dateKey)}
        />
      ) : null}
      {event.hora ? (
        <DetailRow icon={<Clock className="size-4" />} label="Horario" value={event.hora} />
      ) : null}
      {event.materiaNombre ? (
        <DetailRow label="Materia" value={event.materiaNombre} href={subjectHref ?? undefined} />
      ) : null}
      {event.commissionNombre ? (
        <DetailRow label="Comisión" value={event.commissionNombre} />
      ) : null}
      {event.createdByNombre ? (
        <DetailRow
          icon={<UserRound className="size-4" />}
          label="Subido por"
          value={event.createdByNombre}
        />
      ) : null}
    </div>
  )
}

function EventRelatedApuntes({ event }: { event: EventDetailItem }) {
  if (!event.apuntes || event.apuntes.length === 0) return null

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/50">
        Apuntes relacionados
      </p>
      <RelatedApunteLinks apuntes={event.apuntes} limit={event.apuntes.length} />
    </div>
  )
}

function EventDescription({ descripcion }: { descripcion?: string | null }) {
  if (!descripcion) {
    return (
      <p className="rounded-xl border border-dashed border-white/8 bg-white/[0.02] px-4 py-3 text-sm text-white/50">
        Sin descripción por ahora.
      </p>
    )
  }

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/50">
        Descripción
      </p>
      <SafeMarkdown
        className="rounded-xl border border-white/6 bg-white/[0.025] px-4 py-3 text-sm leading-7 text-white/68 [&_a]:cursor-pointer [&_a]:text-red-300 [&_a]:underline [&_p]:m-0 [&_strong]:text-white"
        content={descripcion}
      />
    </div>
  )
}

function EventAdminActions({
  isDeleting,
  onDelete,
  onEdit,
}: {
  isDeleting: boolean
  onDelete: () => void
  onEdit?: () => void
}) {
  return (
    <div
      className={`grid gap-2 border-t border-white/6 pt-5 ${onEdit ? 'grid-cols-2' : 'grid-cols-1'}`}
    >
      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-surface-1 text-sm font-bold text-white/72 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Pencil className="size-4" />
          Editar
        </button>
      ) : null}
      <button
        type="button"
        disabled={isDeleting}
        onClick={onDelete}
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 text-sm font-bold text-rose-300 transition-colors hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trash2 className="size-4" />
        {isDeleting ? 'Borrando...' : 'Eliminar'}
      </button>
    </div>
  )
}

function DetailRow({
  icon,
  label,
  value,
  href,
}: {
  icon?: ReactNode
  label: string
  value: string
  href?: string
}) {
  const content = (
    <span
      className={cn(
        'inline-flex min-w-0 items-center gap-1.5 text-sm font-bold text-white/82',
        href && 'transition-colors hover:text-red-300',
      )}
    >
      <span className="truncate">{value}</span>
      {href ? <ExternalLink className="size-3.5 shrink-0 text-white/35" /> : null}
    </span>
  )

  return (
    <div className="flex min-w-0 items-center justify-between gap-4 rounded-lg bg-white/[0.025] px-3 py-2.5">
      <span className="inline-flex shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">
        {icon ? <span className="text-white/46">{icon}</span> : null}
        {label}
      </span>
      {href ? (
        <Link href={href} className="flex min-w-0 cursor-pointer">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  )
}
