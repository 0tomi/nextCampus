'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AlertDialog } from '@/components/ui/AlertDialog'
import { DarkCard } from '@/components/ui/DarkCard'
import { AnimateIn } from '@/components/ui/AnimateIn'
import { SafeMarkdown } from '@/components/ui/SafeMarkdown'
import { cn } from '@/lib/utils'
import { formatQuizTime } from './quizFormat'
import { OptionButton } from './OptionButton'
import { countMultipleHits, optionFeedback } from './quizOptionState'
import { useQuiz } from './QuizProvider'
import { RankedTimer } from './RankedTimer'

const TRUE_FALSE_OPTIONS = [
  { value: true, label: 'Verdadero', marker: 'V' },
  { value: false, label: 'Falso', marker: 'F' },
]

const PRIMARY_BUTTON =
  'inline-flex min-h-11 min-w-36 items-center justify-center gap-2 bg-primary px-5 py-2.5 text-sm font-bold text-white transition-[background-color,transform] duration-150 ease-out hover:bg-primary-light active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 motion-reduce:active:scale-100 cursor-pointer'

const GHOST_LINK =
  'inline-flex min-h-11 items-center justify-center px-2 text-sm font-semibold text-white/52 underline-offset-4 transition-colors duration-150 ease-out hover:text-white hover:underline cursor-pointer'

export function QuizRunningPhase() {
  const { pregunta } = useQuiz()
  if (!pregunta) return null

  return (
    <div className="space-y-5">
      <QuestionProgressHeader />
      <RankedInvalidationNotice />
      <PracticeStreakNotice />
      <QuestionCard />
      <QuizDialogs />
    </div>
  )
}

function QuestionProgressHeader() {
  const { actions, isPractica, isRanked, progreso, state } = useQuiz()

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
        <span className="font-semibold text-white/56 tabular-nums">
          Pregunta {state.index + 1}<span className="text-white/32"> / {state.preguntas.length}</span>
        </span>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {isRanked && state.rankedTiming ? <RankedTimer timing={state.rankedTiming} totalQuestions={state.preguntas.length} /> : null}
          {state.timeLeft !== null ? <TimerBadge timeLeft={state.timeLeft} /> : null}
          <span className="font-semibold uppercase tracking-[0.18em] text-white/32">{isPractica ? 'Práctica' : isRanked ? 'Ranked · beta' : 'Examen'}</span>
          <button type="button" onClick={actions.openExitDialog} className="-my-2 -mr-3 inline-flex min-h-11 min-w-11 items-center justify-center px-3 py-2 font-semibold text-rose-400 transition-colors duration-150 ease-out hover:text-rose-300 cursor-pointer">
            Salir
          </button>
        </div>
      </div>
      <div className="h-1 w-full overflow-hidden bg-white/[0.06]">
        <div className="h-full w-full origin-left bg-primary transition-transform duration-200 ease-out" style={{ transform: `scaleX(${Math.min(Math.max(progreso, 0), 100) / 100})` }} />
      </div>
    </div>
  )
}

function TimerBadge({ timeLeft }: { timeLeft: number }) {
  return (
    <span
      className={cn(
        'font-mono font-bold px-2 py-0.5 rounded-sm text-[11px] tabular-nums',
        timeLeft < 60 ? 'bg-rose-500/20 text-rose-300' : 'bg-white/[0.06] text-white/80',
        timeLeft < 10 && 'animate-pulse motion-reduce:animate-none',
      )}
    >
      {formatQuizTime(timeLeft)}
    </span>
  )
}

function RankedInvalidationNotice() {
  const { isRanked, state } = useQuiz()
  if (!isRanked || !state.rankedInvalidated) return null

  return (
    <div className="border border-amber-300/25 bg-amber-300/10 px-4 py-3 text-sm leading-6 text-amber-100">
      Este intento queda fuera del top, pero podés terminarlo y ver tu resultado.
    </div>
  )
}

function PracticeStreakNotice() {
  const { isPractica, state } = useQuiz()
  if (!isPractica || state.streakNotice === null) return null

  return (
    <p role="status" className="border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-100">
      ¡Estás en racha de {state.streakNotice} preguntas correctas!
    </p>
  )
}

function QuestionCard() {
  const { pregunta, state } = useQuiz()
  if (!pregunta) return null

  return (
    <DarkCard className="p-6 sm:p-8">
      <AnimateIn key={pregunta.id} className="space-y-6">
        <div>
          <h2 className="break-words text-xl font-black leading-snug tracking-tight text-white sm:text-2xl">
            <SafeMarkdown inline content={pregunta.question} />
          </h2>
          {pregunta.type === 'multiple' ? <p className="mt-3 text-xs text-white/52">Puede haber más de una respuesta correcta.</p> : null}
          <QuestionOptions />
          <PracticeFeedback />
          {state.error ? <p className="mt-6 border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{state.error}</p> : null}
        </div>
      </AnimateIn>
      <QuestionNavigation />
    </DarkCard>
  )
}

function QuestionOptions() {
  const { actions, pregunta, resultado, state } = useQuiz()
  if (!pregunta) return null

  if (pregunta.type === 'truefalse') {
    return (
      <div className="mt-6 space-y-2.5">
        {TRUE_FALSE_OPTIONS.map((option) => (
          <OptionButton
            key={String(option.value)}
            label={option.label}
            marker={option.marker}
            selected={state.answers[pregunta.id] === option.value}
            feedback={optionFeedback(resultado, option.value, state.answers[pregunta.id] === option.value)}
            missedLabel="Correcta"
            disabled={Boolean(resultado)}
            onClick={() => actions.setAnswer(option.value)}
          />
        ))}
      </div>
    )
  }

  const isMulti = pregunta.type === 'multiple'
  const selectedArr = Array.isArray(state.answers[pregunta.id]) ? (state.answers[pregunta.id] as number[]) : []

  return (
    <div className="mt-6 space-y-2.5">
      {pregunta.options?.map((option, index) => {
        const selected = isMulti ? selectedArr.includes(option.id) : state.answers[pregunta.id] === option.id
        return (
          <OptionButton
            key={option.id}
            index={index}
            label={option.label}
            selected={selected}
            feedback={optionFeedback(resultado, option.id, selected)}
            missedLabel={isMulti ? 'Faltó' : 'Correcta'}
            disabled={Boolean(resultado)}
            onClick={() => actions.setAnswer(isMulti ? toggleOption(selectedArr, option.id) : option.id)}
          />
        )
      })}
    </div>
  )
}

function PracticeFeedback() {
  const { isPractica, pregunta, resultado, state } = useQuiz()

  if (!isPractica || !resultado || !pregunta) return null

  const multiple = countMultipleHits(resultado, state.answers[pregunta.id])
  const isPartial = !resultado.correcta && multiple !== null && multiple.hits > 0
  const title = resultado.correcta
    ? 'Correcto'
    : isPartial && multiple
      ? `Casi: acertaste ${multiple.hits} de ${multiple.total}`
      : 'Incorrecto'

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'mt-6 border-l-2 px-4 py-3 text-sm transition-[opacity,translate] duration-200 ease-out starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0',
        resultado.correcta
          ? 'border-emerald-400 bg-emerald-500/10'
          : isPartial
            ? 'border-amber-400 bg-amber-500/10'
            : 'border-rose-400 bg-rose-500/10',
      )}
    >
      <p className="font-bold text-white">{title}</p>
      {resultado.explicacion ? (
        <p className="mt-1 break-words leading-6 text-white/60">
          <SafeMarkdown inline content={resultado.explicacion} />
        </p>
      ) : null}
    </div>
  )
}

function QuestionNavigation() {
  const { actions, canAdvance, isLast, isPractica, isRanked, respondida, resultado, state } = useQuiz()
  const awaitingVerification = isPractica && !resultado
  const showSubmitExam = !isPractica && !isRanked && !isLast

  const primaryLabel = awaitingVerification
    ? state.loading
      ? 'Verificando…'
      : 'Verificar'
    : state.loading
      ? 'Corrigiendo…'
      : isLast
        ? 'Finalizar'
        : 'Siguiente'

  return (
    <div className="sticky bottom-0 z-10 -mx-6 mt-7 flex items-center gap-2 border-t border-white/6 bg-surface-0/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:static sm:mx-0 sm:gap-3 sm:bg-transparent sm:px-0 sm:pt-5 sm:pb-0 sm:backdrop-blur-none">
      <button
        type="button"
        onClick={actions.previous}
        disabled={state.index === 0}
        aria-label="Pregunta anterior"
        className="-ml-2 inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 text-sm font-semibold text-white/52 transition-colors duration-150 ease-out hover:text-white disabled:pointer-events-none disabled:opacity-25 cursor-pointer"
      >
        <ChevronLeft className="size-4" />
        <span className="hidden sm:inline">Anterior</span>
      </button>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {awaitingVerification ? (
          <button type="button" onClick={actions.next} className={GHOST_LINK}>
            <span className="sm:hidden">{isLast ? 'Finalizar' : 'Saltar'}</span>
            <span className="hidden sm:inline">{isLast ? 'Finalizar sin verificar' : 'Avanzar sin verificar'}</span>
          </button>
        ) : null}
        {showSubmitExam ? (
          <button type="button" onClick={actions.openSubmitDialog} className={cn(GHOST_LINK, 'hover:text-rose-300')}>
            <span className="sm:hidden">Entregar</span>
            <span className="hidden sm:inline">Entregar examen</span>
          </button>
        ) : null}
        <button
          type="button"
          onClick={awaitingVerification ? actions.verify : actions.next}
          disabled={state.loading || (awaitingVerification ? !respondida : !canAdvance)}
          className={PRIMARY_BUTTON}
        >
          {primaryLabel}
          {!awaitingVerification && !isLast ? <ChevronRight className="size-4" /> : null}
        </button>
      </div>
    </div>
  )
}

function QuizDialogs() {
  const { actions, state } = useQuiz()

  return (
    <>
      <AlertDialog
        open={state.showExitDialog}
        onClose={actions.closeExitDialog}
        onConfirm={actions.reset}
        title={state.mode === 'practica' ? '¿Salir del quiz?' : '¿Abandonar examen?'}
        description={state.mode === 'ranked' ? 'Si salís ahora, el intento queda fuera del top.' : state.mode === 'examen' ? '¿Estás seguro de que querés abandonar el examen? Perderás tu progreso actual.' : '¿Estás seguro de que querés salir y volver a la pantalla de configuración?'}
        cancelText="Cancelar"
        confirmText="Salir"
        variant="destructive"
      />
      <AlertDialog
        open={state.showSubmitDialog}
        onClose={actions.closeSubmitDialog}
        onConfirm={() => {
          actions.closeSubmitDialog()
          actions.finish()
        }}
        title="¿Entregar examen?"
        description="Se corregirán las preguntas que hayas respondido hasta el momento y finalizará el intento."
        cancelText="Cancelar"
        confirmText="Entregar"
      />
    </>
  )
}

function toggleOption(current: number[], optionIndex: number) {
  return current.includes(optionIndex) ? current.filter((item) => item !== optionIndex) : [...current, optionIndex]
}
