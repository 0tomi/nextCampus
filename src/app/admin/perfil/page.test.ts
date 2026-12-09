import { describe, expect, it } from 'vitest'
import { buildAssignedYearsSummary, roleLabel } from './profile-presenters'

describe('admin perfil page helpers', () => {
  it('describe el rol del admin con copy claro', () => {
    expect(roleLabel('AYUDANTE')).toBe('Ayudante')
    expect(roleLabel('ADMIN')).toBe('Admin')
  })

  it('resume los años asignados según el alcance', () => {
    expect(buildAssignedYearsSummary([], true)).toBe('Acceso a todos los años')
    expect(buildAssignedYearsSummary([], false)).toBe('Sin años asignados')
    expect(buildAssignedYearsSummary(['Primer año'], false)).toBe('1 año asignado: Primer año')
    expect(buildAssignedYearsSummary(['Primer año', 'Segundo año', 'Tercer año'], false)).toBe(
      '3 años asignados: Primer año, Segundo año y 1 más',
    )
  })
})
