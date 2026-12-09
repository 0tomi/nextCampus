import { describe, expect, it } from 'vitest'
import { isUnknownCampusRoute, type RouteCatalog } from './route-catalog'

const catalog: RouteCatalog = new Map([
  ['primero', new Set(['analisis-matematico-i', 'algebra'])],
  ['segundo', new Set(['fisica-ii'])],
])

describe('isUnknownCampusRoute', () => {
  it('accepts the home and known years and subjects', () => {
    expect(isUnknownCampusRoute('/', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/primero', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/primero/algebra', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/segundo/fisica-ii/quiz', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/primero/calendario', catalog)).toBe(false)
  })

  it('flags unknown years and subjects', () => {
    expect(isUnknownCampusRoute('/ruta-inexistente', catalog)).toBe(true)
    expect(isUnknownCampusRoute('/segundo/materia-inexistente', catalog)).toBe(true)
    expect(isUnknownCampusRoute('/segundo/algebra', catalog)).toBe(true)
    expect(isUnknownCampusRoute('/segundo/materia-inexistente/quiz', catalog)).toBe(true)
  })

  it('ignores fixed sections, internal paths and files', () => {
    expect(isUnknownCampusRoute('/mapa', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/configurar', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/admin/login', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/_not-found', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/manifest.webmanifest', catalog)).toBe(false)
  })

  it('decodes encoded segments', () => {
    expect(isUnknownCampusRoute('/primero/%61lgebra', catalog)).toBe(false)
  })
})
