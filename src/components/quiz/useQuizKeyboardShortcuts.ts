'use client'

import { useEffect } from 'react'
import type { PublicQuestion, Resultado, UserAnswer } from './quizTypes'

const EDITABLE_SELECTOR = 'input, textarea, select, [contenteditable="true"]'
const ACTIVATABLE_SELECTOR = 'button, a[href], [role="button"]'

type ShortcutEvent = Pick<KeyboardEvent, 'key' | 'defaultPrevented' | 'repeat' | 'ctrlKey' | 'metaKey' | 'altKey' | 'target'>

type ShortcutContext = {
  answers: Record<string, UserAnswer>
  canAdvance: boolean
  hasOpenDialog: boolean
  index: number
  isPractica: boolean
  pregunta: PublicQuestion
  resultado: Resultado | undefined
  respondida: boolean
}

export type QuizShortcutAction =
  | { type: 'previous' }
  | { type: 'next' }
  | { type: 'verify' }
  | { type: 'answer'; answer: UserAnswer }
  | null

function matchesSelector(target: EventTarget | null, selector: string): boolean {
  if (!target || typeof (target as Element).closest !== 'function') return false
  return (target as Element).closest(selector) !== null
}

/** True when the key event comes from an editable control that consumes typing. */
export function isEditableTarget(target: EventTarget | null): boolean {
  return matchesSelector(target, EDITABLE_SELECTOR)
}

/** True when the focused control handles Enter/Space natively (buttons, links). */
export function isActivatableTarget(target: EventTarget | null): boolean {
  return matchesSelector(target, ACTIVATABLE_SELECTOR)
}

export function resolveQuizShortcut(event: ShortcutEvent, ctx: ShortcutContext): QuizShortcutAction {
  if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return null
  if (ctx.hasOpenDialog || isEditableTarget(event.target)) return null
  if ((event.key === 'Enter' || event.key === ' ') && isActivatableTarget(event.target)) return null

  const { pregunta } = ctx

  if (event.key === 'ArrowLeft') return ctx.index > 0 ? { type: 'previous' } : null
  if (event.key === 'ArrowRight') return ctx.canAdvance ? { type: 'next' } : null

  if (event.key === 'Enter') {
    if (ctx.isPractica && !ctx.resultado) return ctx.respondida ? { type: 'verify' } : null
    return ctx.canAdvance ? { type: 'next' } : null
  }

  if (ctx.resultado) return null

  if (pregunta.type === 'truefalse') {
    const key = event.key.toLowerCase()
    if (key === 'v') return { type: 'answer', answer: true }
    if (key === 'f') return { type: 'answer', answer: false }
    return null
  }

  if (!pregunta.options) return null

  const optionIndex = shortcutToOptionIndex(event.key)
  if (optionIndex === null || optionIndex >= pregunta.options.length) return null

  const option = pregunta.options[optionIndex]
  if (!option) return null
  if (pregunta.type === 'single') return { type: 'answer', answer: option.id }

  const current = Array.isArray(ctx.answers[pregunta.id]) ? (ctx.answers[pregunta.id] as number[]) : []
  return {
    type: 'answer',
    answer: current.includes(option.id) ? current.filter((item) => item !== option.id) : [...current, option.id],
  }
}

export function useQuizKeyboardShortcuts({
  answers,
  canAdvance,
  enabled,
  index,
  isPractica,
  pregunta,
  resultado,
  respondida,
  onAnswer,
  onNext,
  onPrevious,
  onVerify,
}: {
  answers: Record<string, UserAnswer>
  canAdvance: boolean
  enabled: boolean
  index: number
  isPractica: boolean
  pregunta: PublicQuestion | undefined
  resultado: Resultado | undefined
  respondida: boolean
  onAnswer: (answer: UserAnswer) => void
  onNext: () => void
  onPrevious: () => void
  onVerify: () => void
}) {
  useEffect(() => {
    if (!enabled || !pregunta) return

    const currentPregunta = pregunta

    function handleQuizShortcut(event: KeyboardEvent) {
      const action = resolveQuizShortcut(event, {
        answers,
        canAdvance,
        hasOpenDialog: document.querySelector('dialog[open]') !== null,
        index,
        isPractica,
        pregunta: currentPregunta,
        resultado,
        respondida,
      })
      if (!action) return

      if (action.type === 'previous') onPrevious()
      else if (action.type === 'next') onNext()
      else if (action.type === 'verify') onVerify()
      else onAnswer(action.answer)
    }

    window.addEventListener('keydown', handleQuizShortcut)
    return () => window.removeEventListener('keydown', handleQuizShortcut)
  }, [answers, canAdvance, enabled, index, isPractica, onAnswer, onNext, onPrevious, onVerify, pregunta, respondida, resultado])
}

/** Acepta la letra visible de la opción (A, B, C…) o su número (1, 2, 3…). */
export function shortcutToOptionIndex(key: string): number | null {
  if (/^[1-9]$/.test(key)) return Number(key) - 1
  if (/^[a-z]$/i.test(key)) return key.toUpperCase().charCodeAt(0) - 65
  return null
}
