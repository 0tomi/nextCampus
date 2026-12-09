'use client'

import { SafeMarkdown } from '@/components/ui/SafeMarkdown'
import { cn } from '@/lib/utils'
import { answerTone, trimTrailingPeriod, type AnswerTone } from './quizOptionState'
import type { PublicQuestion, Resultado, UserAnswer } from './quizTypes'

const TONE_CLASS: Record<AnswerTone, string> = {
  correct: 'text-emerald-300',
  partial: 'text-amber-300',
  wrong: 'text-rose-300',
  empty: 'text-white/44',
}

export function AnswerSummary({
  question,
  resultado,
  userAnswer,
}: {
  question: PublicQuestion
  resultado: Resultado | undefined
  userAnswer?: UserAnswer
}) {
  if (!resultado) return null

  const tone = answerTone(resultado, userAnswer)
  const userLabels = answerLabels(question, userAnswer)
  const correctLabels = answerLabels(question, resultado.respuestaCorrecta)

  return (
    <dl className="mt-3 space-y-1.5 text-sm">
      <div className="flex flex-wrap gap-x-1.5">
        <dt className="text-white/48">Tu respuesta:</dt>
        <dd className={cn('min-w-0 font-semibold', TONE_CLASS[tone])}>
          {userLabels.length > 0 ? <AnswerList labels={userLabels} /> : 'Sin responder'}
        </dd>
      </div>
      {tone !== 'correct' ? (
        <div className="flex flex-wrap gap-x-1.5">
          <dt className="text-white/48">Respuesta correcta:</dt>
          <dd className="min-w-0 font-semibold text-white/82">
            <AnswerList labels={correctLabels} />
          </dd>
        </div>
      ) : null}
    </dl>
  )
}

function AnswerList({ labels }: { labels: string[] }) {
  if (labels.length === 1) return <SafeMarkdown inline content={labels[0]} />

  return (
    <ul className="mt-1 list-disc space-y-0.5 pl-5">
      {labels.map((label) => (
        <li key={label}>
          <SafeMarkdown inline content={label} />
        </li>
      ))}
    </ul>
  )
}

function answerLabels(question: PublicQuestion, answer: UserAnswer | Resultado['respuestaCorrecta'] | undefined): string[] {
  if (answer === null || answer === undefined) return []
  if (typeof answer === 'boolean') return [answer ? 'Verdadero' : 'Falso']
  const optionLabel = (id: number) => question.options?.find((option) => option.id === id)?.label ?? `Opción ${id + 1}`
  const ids = Array.isArray(answer) ? answer : [answer]
  return ids.map((id) => (ids.length > 1 ? trimTrailingPeriod(optionLabel(id)) : optionLabel(id)))
}
