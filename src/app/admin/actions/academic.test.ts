import { beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({
  updateTag: vi.fn(),
  revalidatePath: vi.fn(),
  requireGeneralAdmin: vi.fn(),
  requireAcademicManager: vi.fn(),
  requireYearAdminForSubjectId: vi.fn(),
  getSubjectDeleteImpact: vi.fn(),
  deleteSubjectStorage: vi.fn(),
  deleteYearStorage: vi.fn(),
  listQuizBankContributionRevocations: vi.fn(),
  revokeContributionBatch: vi.fn(),
  prisma: {
    subject: { findUnique: vi.fn(), delete: vi.fn() },
    academicYear: { findUnique: vi.fn(), delete: vi.fn() },
  },
}))

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidatePath: m.revalidatePath, updateTag: m.updateTag }))
vi.mock('@/lib/prisma', () => ({ prisma: m.prisma }))
vi.mock('@/lib/auth', () => ({
  requireGeneralAdmin: m.requireGeneralAdmin,
  requireAcademicManager: m.requireAcademicManager,
  requireAnyAdmin: vi.fn(),
  requireYearAdminForSubjectId: m.requireYearAdminForSubjectId,
  requireYearAdminForYearId: vi.fn(),
}))
vi.mock('@/lib/storage', () => ({
  deleteSubjectStorage: m.deleteSubjectStorage,
  deleteYearStorage: m.deleteYearStorage,
  listQuizBankContributionRevocations: m.listQuizBankContributionRevocations,
}))
vi.mock('@/lib/queries', () => ({
  queryTags: {
    career: 'career',
    tiposEvento: 'tipos-evento',
    latestApuntes: 'latest-apuntes',
    upcomingEvents: 'upcoming-events',
    year: (slug: string) => `year:${slug}`,
    subject: (slug: string) => `subject:${slug}`,
    subjectContent: (slug: string) => `subject-content:${slug}`,
    apunte: (subject: string, slug: string) => `apunte:${subject}:${slug}`,
    yearMeta: (slug: string) => `year-meta:${slug}`,
    latestApuntesByYear: (slug: string) => `latest-apuntes-year:${slug}`,
    subjectAuthors: (slug: string) => `subject-authors:${slug}`,
    quizBanks: vi.fn(() => 'quiz-bank-tag'),
  },
  getSubjectDeleteImpact: m.getSubjectDeleteImpact,
  getYearDeleteImpact: vi.fn(),
}))
vi.mock('@/lib/audit', () => ({ AUDIT_ACTIONS: {}, recordAudit: vi.fn() }))
vi.mock('@/lib/contributions', () => ({ revokeContributionBatch: m.revokeContributionBatch }))

import { deleteSubjectAction, getSubjectDeleteImpactAction } from './subjects'
import { deleteYearAction } from './years'

function form(entries: Record<string, string>) {
  const result = new FormData()
  for (const [key, value] of Object.entries(entries)) result.set(key, value)
  return result
}

const subjectScope = { subjectSlug: 'calculo', yearSlug: 'primer-anio', yearId: 'year-1', admin: { id: 'admin-1' } }

beforeEach(() => {
  vi.resetAllMocks()
  m.listQuizBankContributionRevocations.mockResolvedValue([])
})

describe('getSubjectDeleteImpactAction', () => {
  it('requires academic management permission before reading the impact', async () => {
    m.requireAcademicManager.mockRejectedValue(new Error('NEXT_REDIRECT'))

    await expect(getSubjectDeleteImpactAction(form({ id: 'subject-1' }))).rejects.toThrow('NEXT_REDIRECT')

    expect(m.requireYearAdminForSubjectId).not.toHaveBeenCalled()
    expect(m.getSubjectDeleteImpact).not.toHaveBeenCalled()
  })

  it('returns the impact for an academic manager of the year', async () => {
    m.requireAcademicManager.mockResolvedValue({ id: 'admin-1' })
    m.requireYearAdminForSubjectId.mockResolvedValue(subjectScope)
    const impact = { apuntes: 3, eventos: 1, comisiones: 2, bancos: 0 }
    m.getSubjectDeleteImpact.mockResolvedValue(impact)

    const result = await getSubjectDeleteImpactAction(form({ id: 'subject-1' }))

    expect(m.requireAcademicManager).toHaveBeenCalledTimes(1)
    expect(result).toEqual(impact)
  })
})

describe('deleteSubjectAction', () => {
  it('revokes quiz bank contributions and invalidates before cleaning storage', async () => {
    m.requireAcademicManager.mockResolvedValue({ id: 'admin-1' })
    m.requireYearAdminForSubjectId.mockResolvedValue(subjectScope)
    m.prisma.subject.findUnique.mockResolvedValue({ nombre: 'Calculo', apuntes: [], agendas: [] })
    m.listQuizBankContributionRevocations.mockResolvedValue([{ ownerId: 'user-1', unitsCount: 3 }])

    await deleteSubjectAction(form({ id: 'subject-1' }))

    expect(m.prisma.subject.delete.mock.invocationCallOrder[0]).toBeLessThan(m.updateTag.mock.invocationCallOrder[0])
    expect(m.updateTag.mock.invocationCallOrder[0]).toBeLessThan(m.deleteSubjectStorage.mock.invocationCallOrder[0])
    expect(m.revokeContributionBatch).toHaveBeenCalledWith('user-1', {
      apuntesCreados: 0,
      eventosCreados: 0,
      bancosPreguntasCreados: 1,
      puntaje: 4,
    })
  })
})

describe('deleteYearAction', () => {
  it('invalidates the quiz banks of every deleted subject before cleaning storage', async () => {
    m.requireGeneralAdmin.mockResolvedValue({ id: 'admin-1' })
    m.prisma.academicYear.findUnique.mockResolvedValue({
      slug: 'primer-anio',
      nombre: 'Primer año',
      subjects: [{ slug: 'calculo', apuntes: [], agendas: [] }],
    })

    await deleteYearAction(form({ id: 'year-1' }))

    expect(m.prisma.academicYear.delete.mock.invocationCallOrder[0]).toBeLessThan(m.updateTag.mock.invocationCallOrder[0])
    expect(m.updateTag.mock.invocationCallOrder[0]).toBeLessThan(m.deleteYearStorage.mock.invocationCallOrder[0])
    expect(m.updateTag).toHaveBeenCalledWith('quiz-bank-tag')
  })
})
