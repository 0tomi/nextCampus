import { describe, expect, it } from 'vitest'
import { createRouteCatalog, isCampusRouteCandidate, isUnknownCampusRoute } from './route-catalog'

const catalog = createRouteCatalog([
  ['primero', ['analisis-matematico-i', 'algebra']],
  ['segundo', ['fisica-ii']],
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
    expect(isUnknownCampusRoute('/segundo/materia-inexistente/quiz', catalog)).toBe(true)
  })

  it('lets known subjects under another or old year through so the page can redirect', () => {
    expect(isUnknownCampusRoute('/primero/fisica-ii', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/segundo/algebra', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/segundo/algebra/quiz', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/anio-1/algebra', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/primero/materia-que-no-existe', catalog)).toBe(true)
    expect(isUnknownCampusRoute('/anio-1/materia-que-no-existe', catalog)).toBe(true)
    expect(isUnknownCampusRoute('/anio-1', catalog)).toBe(true)
  })

  it('ignores fixed sections, internal paths and files', () => {
    expect(isUnknownCampusRoute('/mapa', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/configurar', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/admin/login', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/_not-found', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/manifest.webmanifest', catalog)).toBe(false)
  })

  it('never flags static files from public folders', () => {
    expect(isUnknownCampusRoute('/resources/google_drive_logo_icon_159334.png', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/primero/algebra/diagrama.svg', catalog)).toBe(false)
    expect(isUnknownCampusRoute('/carpeta/sub/archivo.pdf', catalog)).toBe(false)
  })

  it('decodes encoded segments', () => {
    expect(isUnknownCampusRoute('/primero/%61lgebra', catalog)).toBe(false)
  })
})

describe('isCampusRouteCandidate', () => {
  it('accepts year and subject paths', () => {
    expect(isCampusRouteCandidate('/primero')).toBe(true)
    expect(isCampusRouteCandidate('/primero/algebra')).toBe(true)
    expect(isCampusRouteCandidate('/año-nuevo/materia/quiz')).toBe(true)
  })

  it('rejects the home, fixed sections, internal paths and files', () => {
    for (const pathname of [
      '/',
      '/admin',
      '/admin/materias',
      '/api/health',
      '/configurar',
      '/mapa',
      '/mapa/visual',
      '/manifest.webmanifest',
      '/sw.js',
      '/resources',
      '/resources/google_drive_logo_icon_159334.png',
      '/_not-found',
      '/primero/algebra/archivo.pdf',
    ]) {
      expect(isCampusRouteCandidate(pathname), pathname).toBe(false)
    }
  })
})
