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

/**
 * Indica si la ruta apunta a un año o materia que no existe. Solo valida los
 * dos primeros niveles (`/[año]` y `/[año]/[materia]`); el resto lo resuelve
 * cada página. Rutas internas, archivos y secciones fijas nunca se marcan.
 */
export function isUnknownCampusRoute(pathname: string, catalog: RouteCatalog): boolean {
  const segments = pathname.split('/').filter(Boolean).map(decodeSegment)
  const [yearSlug, subjectSlug] = segments

  if (!yearSlug) return false
  if (yearSlug.startsWith('_') || yearSlug.includes('.') || isReservedYearSlug(yearSlug)) {
    return false
  }

  const subjects = catalog.get(yearSlug)
  if (!subjects) return true
  if (!subjectSlug) return false
  if (segments.length === 2 && YEAR_STATIC_CHILDREN.has(subjectSlug)) return false

  return !subjects.has(subjectSlug)
}
