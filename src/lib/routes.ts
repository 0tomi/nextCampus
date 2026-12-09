interface SubjectRouteOptions {
  yearSlug: string
  subjectSlug: string
  commissionSlug?: string | null
}

interface ApunteRouteOptions {
  yearSlug: string
  subjectSlug: string
  apunteSlug: string
}

export function buildSubjectHref({
  yearSlug,
  subjectSlug,
  commissionSlug,
}: SubjectRouteOptions) {
  const baseHref = `/${yearSlug}/${subjectSlug}`

  return commissionSlug ? `${baseHref}/${commissionSlug}` : baseHref
}

export function buildSubjectQuizHref({ yearSlug, subjectSlug }: SubjectRouteOptions) {
  return `${buildSubjectHref({ yearSlug, subjectSlug })}/quiz`
}

export function buildApunteHref({ yearSlug, subjectSlug, apunteSlug }: ApunteRouteOptions) {
  return `${buildSubjectHref({ yearSlug, subjectSlug })}/apuntes/${apunteSlug}`
}
