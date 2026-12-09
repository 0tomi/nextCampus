import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { findManyMock } = vi.hoisted(() => ({ findManyMock: vi.fn() }))

vi.mock('@/lib/prisma', () => ({ prisma: { academicYear: { findMany: findManyMock } } }))

type YearRow = { slug: string; subjects: { slug: string }[] }

const initialYears: YearRow[] = [{ slug: 'primero', subjects: [{ slug: 'algebra' }] }]
const yearsWithNewSubject: YearRow[] = [
  { slug: 'primero', subjects: [{ slug: 'algebra' }, { slug: 'fisica' }] },
]

async function loadModule() {
  return import('./route-catalog.server')
}

function never<T>(): Promise<T> {
  return new Promise<T>(() => {})
}

beforeEach(() => {
  vi.resetModules()
  findManyMock.mockReset()
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-09T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('loadRouteCatalog', () => {
  it('returns null when the database does not answer in time', async () => {
    findManyMock.mockReturnValue(never())
    const { loadRouteCatalog, CATALOG_TIMEOUT_MS } = await loadModule()

    const pending = loadRouteCatalog()
    await vi.advanceTimersByTimeAsync(CATALOG_TIMEOUT_MS)

    await expect(pending).resolves.toBeNull()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('falls back to the previous catalog when a refresh is slow', async () => {
    findManyMock.mockResolvedValueOnce(initialYears)
    const { loadRouteCatalog, CATALOG_TIMEOUT_MS } = await loadModule()
    const first = await loadRouteCatalog()

    vi.advanceTimersByTime(61_000)
    findManyMock.mockReturnValueOnce(never())
    const pending = loadRouteCatalog()
    await vi.advanceTimersByTimeAsync(CATALOG_TIMEOUT_MS)

    await expect(pending).resolves.toBe(first)
  })

  it('clears the timeout when the database answers first', async () => {
    findManyMock.mockResolvedValueOnce(initialYears)
    const { loadRouteCatalog } = await loadModule()

    const catalog = await loadRouteCatalog()

    expect(catalog?.years.get('primero')?.has('algebra')).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('isMissingCampusRoute', () => {
  it('confirms a miss without refreshing a recent catalog', async () => {
    findManyMock.mockResolvedValue(initialYears)
    const { isMissingCampusRoute } = await loadModule()

    await expect(isMissingCampusRoute('/primero/fisica')).resolves.toBe(true)
    expect(findManyMock).toHaveBeenCalledTimes(1)
  })

  it('refreshes an older catalog once before answering 404', async () => {
    findManyMock.mockResolvedValueOnce(initialYears).mockResolvedValueOnce(yearsWithNewSubject)
    const { isMissingCampusRoute, loadRouteCatalog, MISS_REFRESH_AFTER_MS } = await loadModule()
    await loadRouteCatalog()

    vi.advanceTimersByTime(MISS_REFRESH_AFTER_MS + 1)

    await expect(isMissingCampusRoute('/primero/fisica')).resolves.toBe(false)
    expect(findManyMock).toHaveBeenCalledTimes(2)
  })

  it('keeps the 404 when the refreshed catalog still lacks the slug', async () => {
    findManyMock.mockResolvedValue(initialYears)
    const { isMissingCampusRoute, loadRouteCatalog, MISS_REFRESH_AFTER_MS } = await loadModule()
    await loadRouteCatalog()

    vi.advanceTimersByTime(MISS_REFRESH_AFTER_MS + 1)

    await expect(isMissingCampusRoute('/primero/inexistente')).resolves.toBe(true)
    expect(findManyMock).toHaveBeenCalledTimes(2)
  })

  it('does not answer 404 when the refresh times out', async () => {
    findManyMock.mockResolvedValueOnce(initialYears).mockReturnValueOnce(never())
    const { isMissingCampusRoute, loadRouteCatalog, MISS_REFRESH_AFTER_MS, CATALOG_TIMEOUT_MS } =
      await loadModule()
    await loadRouteCatalog()

    vi.advanceTimersByTime(MISS_REFRESH_AFTER_MS + 1)
    const pending = isMissingCampusRoute('/primero/inexistente')
    await vi.advanceTimersByTimeAsync(CATALOG_TIMEOUT_MS)

    await expect(pending).resolves.toBe(false)
  })
})
