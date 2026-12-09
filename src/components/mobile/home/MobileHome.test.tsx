import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/link', () => ({
  default: (props: { href: string; children: React.ReactNode; prefetch?: boolean }) => {
    const { href, children, prefetch, ...anchorProps } = props
    void prefetch
    return (
      <a href={href} {...anchorProps}>
        {children}
      </a>
    )
  },
}))

vi.mock('@/components/admin/AdminControls', () => ({
  AdminControls: () => null,
}))

vi.mock('@/components/admin/HomeAdminOverlay', () => ({
  AddYearButton: () => null,
  YearAdminBar: () => null,
  SubjectAdminRow: () => null,
  AddSubjectButton: () => null,
}))

vi.mock('@/components/events/EventDetailSheet', () => ({
  EventDetailSheet: () => null,
}))

vi.mock('@/components/mobile/calendar/MobileCalendar', () => ({
  MobileCalendar: () => null,
}))

vi.mock('@/components/home/HomeLatestApuntes', () => ({
  HomeLatestApuntes: () => null,
}))

vi.mock('@/components/ui/NosotrosModal', () => ({
  NosotrosModal: () => null,
}))

vi.mock('@/components/pwa/InstallPWA', () => ({
  InstallPWAHeroButton: () => null,
}))

function makeCareer() {
  return {
    nombre: 'Licenciatura en Sistemas',
    descripcion: 'FCYT - UADER',
    years: [
      {
        id: 'year-1',
        slug: 'primero',
        nombre: 'Primer año',
        color: null,
        orden: 1,
        subjects: [
          {
            id: 'sub-1',
            slug: 'calculo',
            nombre: 'Cálculo',
            descripcion: null,
            links: [],
            commissions: [],
          },
        ],
      },
      {
        id: 'year-2',
        slug: 'segundo',
        nombre: 'Segundo año',
        color: null,
        orden: 2,
        subjects: [
          {
            id: 'sub-2',
            slug: 'algoritmos',
            nombre: 'Algoritmos',
            descripcion: null,
            links: [],
            commissions: [],
          },
          {
            id: 'sub-3',
            slug: 'sistemas',
            nombre: 'Sistemas Operativos',
            descripcion: null,
            links: [],
            commissions: [],
          },
        ],
      },
    ],
  }
}

describe('MobileHome year carousel filtering', () => {
  it('shows only configured years and subjects in mobile carousel when preferences hide others', async () => {
    const { MobileHome } = await import('./MobileHome')

    const markup = renderToStaticMarkup(
      <MobileHome
        career={makeCareer()}
        initialPrefs={{
          hiddenYears: ['primero'],
          hiddenSubjects: ['sistemas'],
          hiddenCommissions: [],
        }}
        upcomingEvents={[]}
        tiposEvento={[]}
        calendarEvents={[]}
        latestApuntes={[]}
        hasAnyNotes={false}
        desktopCalendar={null}
        desktopYears={null}
      />,
    )

    expect(markup).toContain('Segundo año')
    expect(markup).toContain('Algoritmos')
    expect(markup).not.toContain('Primer año')
    expect(markup).not.toContain('Cálculo')
    expect(markup).not.toContain('Sistemas Operativos')
    expect(markup).toContain('Ver todos los años')
  })

  it('shows all years when no preferences are configured', async () => {
    const { MobileHome } = await import('./MobileHome')

    const markup = renderToStaticMarkup(
      <MobileHome
        career={makeCareer()}
        initialPrefs={null}
        upcomingEvents={[]}
        tiposEvento={[]}
        calendarEvents={[]}
        latestApuntes={[]}
        hasAnyNotes={false}
        desktopCalendar={null}
        desktopYears={null}
      />,
    )

    expect(markup).toContain('Primer año')
    expect(markup).toContain('Segundo año')
    expect(markup).not.toContain('Ver todos los años')
  })
})
