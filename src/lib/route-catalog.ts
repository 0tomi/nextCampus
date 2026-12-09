import { isReservedYearSlug } from '@/lib/year-slugs'

/** Slugs de años con los slugs de sus materias, más todas las materias juntas. */
export type RouteCatalog = {
  years: ReadonlyMap<string, ReadonlySet<string>>
  /** Materias de cualquier año: la página redirige a su año actual. */
  allSubjectSlugs: ReadonlySet<string>
}

export function createRouteCatalog(entries: Iterable<readonly [string, Iterable<string>]>): RouteCatalog {
  const years = new Map<string, ReadonlySet<string>>()
  const allSubjectSlugs = new Set<string>()
  for (const [yearSlug, subjectSlugs] of entries) {
    const subjects = new Set(subjectSlugs)
    years.set(yearSlug, subjects)
    for (const subjectSlug of subjects) allSubjectSlugs.add(subjectSlug)
  }
  return { years, allSubjectSlugs }
}

const YEAR_STATIC_CHILDREN: ReadonlySet<string> = new Set(['calendario'])

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

/** Carpetas de `public/` que comparten raíz con las rutas del campus. */
const STATIC_ROOTS: ReadonlySet<string> = new Set(['resources'])

function toSegments(pathname: string): string[] {
  return pathname.split('/').filter(Boolean).map(decodeSegment)
}

/**
 * Indica si la ruta puede ser un año o materia del campus. Rutas internas,
 * secciones fijas, carpetas estáticas y cualquier archivo quedan afuera, así
 * nunca hace falta consultar el catálogo para ellas.
 */
export function isCampusRouteCandidate(pathname: string): boolean {
  const segments = toSegments(pathname)
  const [yearSlug] = segments

  if (!yearSlug) return false
  if (segments.some((segment) => segment.includes('.'))) return false

  return !(
    yearSlug.startsWith('_') ||
    isReservedYearSlug(yearSlug) ||
    STATIC_ROOTS.has(yearSlug)
  )
}

/**
 * Indica si la ruta apunta a un año o materia que no existe. Solo valida los
 * dos primeros niveles (`/[año]` y `/[año]/[materia]`); el resto lo resuelve
 * cada página. Una materia conocida pasa aunque el año no coincida (cambió de
 * año o llega con un slug viejo), porque su página redirige a la ruta correcta.
 */
export function isUnknownCampusRoute(pathname: string, catalog: RouteCatalog): boolean {
  if (!isCampusRouteCandidate(pathname)) return false

  const segments = toSegments(pathname)
  const [yearSlug, subjectSlug] = segments

  const subjects = catalog.years.get(yearSlug)
  if (!subjectSlug) return !subjects
  if (catalog.allSubjectSlugs.has(subjectSlug)) return false
  if (!subjects) return true
  if (segments.length === 2 && YEAR_STATIC_CHILDREN.has(subjectSlug)) return false

  return !subjects.has(subjectSlug)
}
