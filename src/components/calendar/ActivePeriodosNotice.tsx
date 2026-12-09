import { getActivePeriodos, PERIODO_TONE_SOLID, type PeriodoCalendario } from '@/lib/periodos'
import { cn, formatDayMonth } from '@/lib/utils'

/**
 * Muestra los períodos académicos en curso (por ejemplo, mesas de examen)
 * cuando no hay eventos próximos para listar.
 */
export function ActivePeriodosNotice({
  periodos,
  todayKey,
  className,
}: {
  periodos: readonly PeriodoCalendario[] | undefined
  todayKey: string
  className?: string
}) {
  const active = getActivePeriodos(periodos, todayKey)
  if (active.length === 0) return null

  return (
    <ul className={cn('flex flex-col gap-2', className)}>
      {active.map((periodo) => (
        <li
          key={periodo.id}
          className="flex items-center gap-3 rounded-lg border border-white/8 bg-[#1a1a1a] px-4 py-3 text-sm"
        >
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: PERIODO_TONE_SOLID[periodo.categoria.tone] }}
          />
          <span className="min-w-0 text-white/80">
            En curso: <span className="font-semibold text-white">{periodo.titulo}</span>, hasta el{' '}
            {formatDayMonth(periodo.fechaFin)}
          </span>
        </li>
      ))}
    </ul>
  )
}
