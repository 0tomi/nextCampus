import { describe, expect, it } from 'vitest'
import { getActivePeriodos, type PeriodoCalendario } from './periodos'

const periodo = (id: string, fechaInicio: string, fechaFin: string): PeriodoCalendario => ({
  id,
  categoriaId: 'mesas',
  categoria: { id: 'mesas', label: 'Mesas', tone: 'sky' },
  titulo: id,
  fechaInicio,
  fechaFin,
})

describe('getActivePeriodos', () => {
  it('returns periods that include the day, inclusive on both ends and sorted by end date', () => {
    const periodos = [
      periodo('largo', '2026-07-01', '2026-07-31'),
      periodo('corto', '2026-07-10', '2026-07-12'),
      periodo('pasado', '2026-06-01', '2026-06-30'),
      periodo('futuro', '2026-08-01', '2026-08-15'),
    ]
    expect(getActivePeriodos(periodos, '2026-07-12').map((p) => p.id)).toEqual(['corto', 'largo'])
    expect(getActivePeriodos(periodos, '2026-07-01').map((p) => p.id)).toEqual(['largo'])
  })

  it('handles missing data', () => {
    expect(getActivePeriodos(undefined, '2026-07-01')).toEqual([])
  })
})
