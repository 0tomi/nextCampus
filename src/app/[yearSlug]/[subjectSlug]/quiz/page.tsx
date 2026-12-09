import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { getSubjectQuizMeta, getUserNamesByAccountId } from '@/lib/queries'
import { listQuizBanks, getQuizBankSummaries } from '@/lib/storage'
import { AppTopbar } from '@/components/shell/AppTopbar'
import {
  buildSubjectHref,
  buildSubjectQuizHref,
} from '@/lib/routes'
import { QuizRunnerClient } from '@/components/quiz/QuizRunnerClient'

export const metadata: Metadata = {
  title: 'Quiz | NextCampus',
  description: 'Practicá preguntas por unidad para preparar la materia.',
}


export default async function QuizPage({
  params,
}: {
  params: Promise<{ yearSlug: string; subjectSlug: string }>
}) {
  const { yearSlug, subjectSlug } = await params
  const subject = await getSubjectQuizMeta(subjectSlug)
  if (!subject) notFound()

  const canonicalQuizHref = buildSubjectQuizHref({
    yearSlug: subject.year.slug,
    subjectSlug: subject.slug,
  })

  if (subject.year.slug !== yearSlug) {
    redirect(canonicalQuizHref)
  }

  const banks = await listQuizBanks(subject.year.slug, subject.slug)
  const [summaries, nombrePorId] = await Promise.all([
    getQuizBankSummaries(subject.year.slug, subject.slug, banks),
    getUserNamesByAccountId(banks.map((bank) => bank.subidoPorId)),
  ])

  const bancos = summaries.map((b) => {
    return {
      id: b.id,
      nombre: b.nombre,
      totalPreguntas: b.totalPreguntas,
      descripcion: b.descripcion ?? null,
      unidades: b.unidades,
      subidoPorId: b.subidoPorId ?? null,
      subidoPorNombre: b.subidoPorId ? nombrePorId.get(b.subidoPorId) ?? null : null,
    }
  })

  return (
    <div className="min-h-screen bg-surface-0">
      <AppTopbar
        backHref={buildSubjectHref({
          yearSlug: subject.year.slug,
          subjectSlug: subject.slug,
        })}
        backLabel={subject.nombre}
      />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <QuizRunnerClient
          subjectSlug={subject.slug}
          subjectNombre={subject.nombre}
          bancos={bancos}
          yearId={subject.year.id}
        />
      </main>
    </div>
  )
}
