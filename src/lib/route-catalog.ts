import { isReservedYearSlug } from '@/lib/year-slugs'

/** Slugs de años con los slugs de sus materias. */
export type RouteCatalog = ReadonlyMap<string, ReadonlySet<string>>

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
 * cada página.
 */
export function isUnknownCampusRoute(pathname: string, catalog: RouteCatalog): boolean {
  if (!isCampusRouteCandidate(pathname)) return false

  const segments = toSegments(pathname)
  const [yearSlug, subjectSlug] = segments

  const subjects = catalog.get(yearSlug)
  if (!subjects) return true
  if (!subjectSlug) return false
  if (segments.length === 2 && YEAR_STATIC_CHILDREN.has(subjectSlug)) return false

  return !subjects.has(subjectSlug)
}
