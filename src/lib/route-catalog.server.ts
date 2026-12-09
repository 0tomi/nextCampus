import { prisma } from '@/lib/prisma'
import { createRouteCatalog, isUnknownCampusRoute, type RouteCatalog } from '@/lib/route-catalog'

const CATALOG_TTL_MS = 60_000
/** Tiempo máximo que una request espera a la base antes de seguir sin catálogo. */
export const CATALOG_TIMEOUT_MS = 300
/** Antigüedad a partir de la cual un slug desconocido fuerza un refresco. */
export const MISS_REFRESH_AFTER_MS = 5_000

let cached: { catalog: RouteCatalog; fetchedAt: number } | null = null
let inFlight: Promise<RouteCatalog | null> | null = null

async function fetchRouteCatalog(): Promise<RouteCatalog> {
  const years = await prisma.academicYear.findMany({
    select: { slug: true, subjects: { select: { slug: true } } },
  })
  return createRouteCatalog(
    years.map((year) => [year.slug, year.subjects.map((subject) => subject.slug)] as const),
  )
}

// Una sola consulta en vuelo; si termina después del timeout igual actualiza
// el caché para las próximas requests.
function startFetch(): Promise<RouteCatalog | null> {
  inFlight ??= fetchRouteCatalog()
    .then((catalog) => {
      cached = { catalog, fetchedAt: Date.now() }
      return catalog
    })
    .catch(() => null)
    .finally(() => {
      inFlight = null
    })
  return inFlight
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    clearTimeout(timer)
  }
}

/** Catálogo recién leído, o `null` si la base falla o tarda demasiado. */
function fetchWithinBudget(): Promise<RouteCatalog | null> {
  return withTimeout(startFetch(), CATALOG_TIMEOUT_MS)
}

function cacheAge(): number {
  return cached ? Date.now() - cached.fetchedAt : Number.POSITIVE_INFINITY
}

/**
 * Catálogo liviano de slugs para responder 404 reales antes de renderizar.
 * Si la base no responde a tiempo devuelve el último catálogo conocido o
 * `null`, para que la página decida sola.
 */
export async function loadRouteCatalog(): Promise<RouteCatalog | null> {
  if (cached && cacheAge() < CATALOG_TTL_MS) return cached.catalog
  return (await fetchWithinBudget()) ?? cached?.catalog ?? null
}

/**
 * Indica si la ruta es un año o materia inexistente. Antes de confirmar un 404
 * con un catálogo de más de unos segundos se vuelve a leer una vez, para no
 * rechazar un año o materia recién creado.
 */
export async function isMissingCampusRoute(pathname: string): Promise<boolean> {
  const catalog = await loadRouteCatalog()
  if (!catalog || !isUnknownCampusRoute(pathname, catalog)) return false
  if (cacheAge() < MISS_REFRESH_AFTER_MS) return true

  const fresh = await fetchWithinBudget()
  return fresh !== null && isUnknownCampusRoute(pathname, fresh)
}
