import { renderToStaticMarkup } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { MobileCalendar, type MobileCalendarEvent } from './MobileCalendar'

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-09-11T12:00:00Z') })
})

afterAll(() => {
  vi.useRealTimers()
})

vi.mock('@/components/admin/AdminControls', () => ({
  AdminControls: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock('@/components/events/EventDetailSheet', () => ({
  EventDetailSheet: () => null,
}))

describe('MobileCalendar', () => {
  const eventsInJune: MobileCalendarEvent[] = [
    {
      id: 'event-june-1',
      titulo: 'Parcial 1',
      fecha: '2026-06-15',
      hora: '18:00',
      descripcion: 'Primer examen parcial',
      tipo: 'Examen',
      tipoId: 'tipo-1',
      materiaNombre: 'Sistemas Operativos',
      subjectSlug: 'sistemas-operativos',
    },
    {
      id: 'event-july-1',
      titulo: 'Recuperatorio',
      fecha: '2026-07-02',
      hora: '18:00',
      descripcion: 'Recuperatorio',
      tipo: 'Examen',
      tipoId: 'tipo-1',
      materiaNombre: 'Sistemas Operativos',
      subjectSlug: 'sistemas-operativos',
    },
  ]

  it('abre en el mes actual aunque la materia tenga sus primeros eventos en junio o julio', () => {
    const markup = renderToStaticMarkup(
      <MobileCalendar
        events={eventsInJune}
        accent="#3b82f6"
      />,
    )

    // El mes actual es Septiembre (2026-09-11); no debe abrirse en Junio por defecto.
    expect(markup).toContain('Septiembre')
    expect(markup).not.toContain('Junio')
    expect(markup).not.toContain('Parcial 1')
  })

  it('respeta initialDate cuando se le proporciona explícitamente', () => {
    const markup = renderToStaticMarkup(
      <MobileCalendar
        events={eventsInJune}
        accent="#3b82f6"
        initialDate="2026-06-15"
      />,
    )

    expect(markup).toContain('Junio')
    expect(markup).not.toContain('Septiembre')
  })

  it('shows only the controlled day even when internal initial selection differs', () => {
    const markup = renderToStaticMarkup(
      <MobileCalendar
        events={eventsInJune}
        accent="#3b82f6"
        initialDate="2026-06-01"
        initialSelected="2026-06-15"
        selectedDate={new Date(2026, 5, 16)}
      />,
    )

    expect(markup).toContain('Sin eventos este día.')
    expect(markup).toContain('Ver mes')
    expect(markup).not.toContain('Primer examen parcial')
  })

  it('returns to all month events when the controlled selection is cleared', () => {
    const markup = renderToStaticMarkup(
      <MobileCalendar
        events={eventsInJune}
        accent="#3b82f6"
        initialDate="2026-06-01"
        initialSelected="2026-06-16"
        selectedDate={null}
      />,
    )

    expect(markup).toContain('Todos los eventos')
    expect(markup).toContain('Parcial 1')
    expect(markup).not.toContain('Ver mes')
  })

  it('opens on the Argentina month late at night even when the server runs in UTC', () => {
    const previousTz = process.env.TZ
    process.env.TZ = 'UTC'
    // 22:30 on September 30 in Argentina is already October 1 in UTC.
    vi.setSystemTime(new Date('2026-10-01T01:30:00Z'))
    try {
      const markup = renderToStaticMarkup(<MobileCalendar events={[]} accent="#3b82f6" />)
      expect(markup).toContain('Septiembre')
      expect(markup).not.toContain('Octubre')
    } finally {
      vi.setSystemTime(new Date('2026-09-11T12:00:00Z'))
      process.env.TZ = previousTz
    }
  })
})
