import { prisma } from '@/lib/prisma'
import type { RouteCatalog } from '@/lib/route-catalog'

const CATALOG_TTL_MS = 60_000

let cached: { catalog: RouteCatalog; expiresAt: number } | null = null
let inFlight: Promise<RouteCatalog | null> | null = null

async function fetchRouteCatalog(): Promise<RouteCatalog> {
  const years = await prisma.academicYear.findMany({
    select: { slug: true, subjects: { select: { slug: true } } },
  })
  return new Map(
    years.map((year) => [year.slug, new Set(year.subjects.map((subject) => subject.slug))]),
  )
}

/**
 * Catálogo liviano de slugs para responder 404 reales antes de renderizar.
 * Devuelve `null` si la base no responde, para que la página decida sola.
 */
export async function loadRouteCatalog(): Promise<RouteCatalog | null> {
  const now = Date.now()
  if (cached && cached.expiresAt > now) return cached.catalog

  inFlight ??= fetchRouteCatalog()
    .then((catalog) => {
      cached = { catalog, expiresAt: Date.now() + CATALOG_TTL_MS }
      return catalog
    })
    .catch(() => cached?.catalog ?? null)
    .finally(() => {
      inFlight = null
    })

  return inFlight
}
