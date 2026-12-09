import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EventDetailSheet } from './EventDetailSheet'

const adminAccess = vi.hoisted(() => ({ value: true as boolean | null }))

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock('@/app/admin/actions/eventos', () => ({ deleteEvento: vi.fn() }))
vi.mock('@/components/admin/adminAccess', () => ({ useAdminAccess: () => adminAccess.value }))
vi.mock('@/components/admin/EventModal', () => ({
  EventModal: () => <div data-testid="event-modal" />,
}))
vi.mock('@/components/ui/AlertDialog', () => ({
  AlertDialog: () => <div data-testid="delete-dialog" />,
}))
vi.mock('@/components/ui/Sheet', () => ({
  Sheet: ({ open, children }: { open: boolean; children: ReactNode }) =>
    open ? <div>{children}</div> : null,
}))
vi.mock('@/components/ui/SafeMarkdown', () => ({ SafeMarkdown: () => null }))
vi.mock('@/components/events/RelatedApunteLinks', () => ({ RelatedApunteLinks: () => null }))

const event = {
  id: 'evt-1',
  titulo: 'Parcial',
  fecha: '2026-10-22',
  hora: null,
  tipo: 'Examen',
  tipoId: 't',
  yearSlug: 'primero',
  subjectSlug: 'calculo',
  materiaNombre: 'Cálculo',
  descripcion: '',
  apuntes: [],
}

function render(tiposEvento: { id: string; nombre: string }[]) {
  return renderToString(
    <EventDetailSheet event={event} open onClose={() => {}} tiposEvento={tiposEvento} />,
  )
}

describe('EventDetailSheet admin actions', () => {
  beforeEach(() => {
    adminAccess.value = true
  })

  it('lets admins edit and delete when event types are available', () => {
    const html = render([{ id: 't', nombre: 'Examen' }])
    expect(html).toContain('Editar')
    expect(html).toContain('Eliminar')
    expect(html).toContain('data-testid="event-modal"')
    expect(html).toContain('data-testid="delete-dialog"')
  })

  it('still lets admins delete when event types are not loaded', () => {
    const html = render([])
    expect(html).not.toContain('Editar')
    expect(html).not.toContain('data-testid="event-modal"')
    expect(html).toContain('Eliminar')
    expect(html).toContain('data-testid="delete-dialog"')
  })

  it('hides every admin action without admin access', () => {
    adminAccess.value = false
    const html = render([{ id: 't', nombre: 'Examen' }])
    expect(html).not.toContain('Editar')
    expect(html).not.toContain('>Eliminar<')
    expect(html).not.toContain('data-testid="event-modal"')
  })
})

describe('EventDetailSheet layout', () => {
  it('lets long subject names shrink inside the detail rows', () => {
    const html = renderToString(
      <EventDetailSheet
        event={{ ...event, materiaNombre: 'Una materia con un nombre larguísimo que no entra en pantalla' }}
        open
        onClose={() => {}}
      />,
    )
    expect(html).toContain('grid-cols-[minmax(0,1fr)]')
    expect(html).toContain('flex min-w-0 items-center justify-between')
  })
})
