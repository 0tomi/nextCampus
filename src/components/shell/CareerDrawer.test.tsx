import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { UserPreferences } from '@/lib/preferences'
import { CareerDrawer, type CareerDrawerYear } from './CareerDrawer'

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

const years: CareerDrawerYear[] = [
  {
    slug: 'primero',
    nombre: 'Primer año',
    subjectsCount: 2,
    orden: 1,
    subjects: [
      { id: 's1', slug: 'algebra', nombre: 'Álgebra' },
      { id: 's2', slug: 'analisis', nombre: 'Análisis' },
    ],
  },
  {
    slug: 'segundo',
    nombre: 'Segundo año',
    subjectsCount: 1,
    orden: 2,
    subjects: [{ id: 's3', slug: 'fisica', nombre: 'Física' }],
  },
]

function render(initialPrefs: UserPreferences | null) {
  return renderToStaticMarkup(
    <CareerDrawer
      open={false}
      onClose={() => {}}
      careerName="Carrera"
      drawerYears={years}
      initialPrefs={initialPrefs}
      pathname="/"
    />,
  )
}

describe('CareerDrawer', () => {
  it('hides the subjects section when every subject is hidden', () => {
    const html = render({ hiddenYears: [], hiddenSubjects: ['algebra', 'analisis', 'fisica'], hiddenCommissions: [] })
    expect(html).not.toContain('MIS MATERIAS')
    expect(html).toContain('AÑOS ACADÉMICOS')
  })

  it('hides the subjects section when there are no saved preferences', () => {
    expect(render(null)).not.toContain('MATERIAS</span>')
  })

  it('lists the chosen subjects and still shows every academic year', () => {
    const html = render({ hiddenYears: ['segundo'], hiddenSubjects: ['analisis'], hiddenCommissions: [] })
    expect(html).toContain('MIS MATERIAS')
    expect(html).toContain('Álgebra')
    expect(html).not.toContain('Análisis')
    expect(html).toContain('AÑOS ACADÉMICOS')
    expect(html).toContain('href="/primero"')
    expect(html).toContain('href="/segundo"')
  })
})
