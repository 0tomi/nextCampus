'use client'

import { Check, X } from 'lucide-react'
import { SafeMarkdown } from '@/components/ui/SafeMarkdown'
import { cn } from '@/lib/utils'
import { optionLetter, type OptionFeedback } from './quizOptionState'

const FEEDBACK_LABEL: Record<Exclude<OptionFeedback, 'idle'>, string> = {
  'selected-correct': 'La elegiste y es correcta',
  missed: 'Te faltó marcarla',
  'selected-wrong': 'La elegiste y es incorrecta',
  neutral: '',
}

export function OptionButton({
  label,
  index,
  marker,
  selected,
  feedback,
  missedLabel = 'Faltó',
  disabled,
  onClick,
}: {
  label: string
  /** Posición de la opción: se muestra como letra (A, B, C…). */
  index?: number
  /** Marca alternativa cuando no hay índice (por ejemplo, V / F). */
  marker?: string
  selected: boolean
  feedback: OptionFeedback
  missedLabel?: string
  disabled: boolean
  onClick: () => void
}) {
  const badge = typeof index === 'number' ? optionLetter(index) : marker
  const srLabel = feedback === 'idle' ? '' : FEEDBACK_LABEL[feedback]

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      data-feedback={feedback}
      className={cn(
        'flex w-full min-w-0 items-center gap-3 border px-4 py-3.5 text-left text-sm cursor-pointer disabled:cursor-not-allowed',
        'transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.98] disabled:active:scale-100 motion-reduce:active:scale-100',
        feedback === 'idle' && (selected ? 'border-primary/45 bg-primary/12' : 'border-white/[0.06] bg-surface-3 hover:border-white/12'),
        feedback === 'selected-correct' && 'border-emerald-400/50 bg-emerald-500/10',
        feedback === 'missed' && 'border-dashed border-emerald-400/60 bg-surface-3',
        feedback === 'selected-wrong' && 'animate-quiz-shake border-rose-400/50 bg-rose-500/10',
        feedback === 'neutral' && 'border-white/[0.06] bg-surface-3 opacity-55',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-6 shrink-0 items-center justify-center text-xs font-bold',
          feedback === 'selected-correct' && 'animate-quiz-correct-pulse bg-emerald-500/20 text-emerald-300',
          feedback === 'missed' && 'bg-emerald-500/10 text-emerald-300',
          feedback === 'selected-wrong' && 'bg-rose-500/20 text-rose-300',
          feedback === 'neutral' && 'bg-white/[0.06] text-white/44',
          feedback === 'idle' && (selected ? 'bg-primary text-white' : 'bg-white/[0.06] text-white/44'),
        )}
      >
        {badge ?? (selected ? '•' : '')}
      </span>
      <SafeMarkdown inline content={label} className="min-w-0 flex-1 leading-relaxed text-white/82" />
      {feedback === 'missed' ? (
        <span aria-hidden className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
          {missedLabel}
        </span>
      ) : null}
      <span aria-hidden className="flex size-4 shrink-0 items-center justify-center">
        {feedback === 'selected-correct' ? <Check className="size-4 text-emerald-300" /> : null}
        {feedback === 'selected-wrong' ? <X className="size-4 text-rose-300" /> : null}
      </span>
      {srLabel ? <span className="sr-only">{srLabel}</span> : null}
    </button>
  )
}
