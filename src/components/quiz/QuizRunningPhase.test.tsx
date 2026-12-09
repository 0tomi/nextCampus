import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createInitialQuizState, type QuizState } from './quizReducer'
import { QuizRunningPhase } from './QuizRunningPhase'

const context = vi.hoisted(() => ({ value: {} as Record<string, unknown> }))
vi.mock('./QuizProvider', () => ({ useQuiz: () => context.value }))
vi.mock('./RankedHistory', () => ({ RankedProgressCard: () => null }))
vi.mock('@/components/ui/AnimateIn', () => ({
  AnimateIn: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))
vi.mock('@/components/ui/AlertDialog', () => ({ AlertDialog: () => null }))

let state: QuizState
beforeEach(() => {
  state = {
    ...createInitialQuizState([]),
    phase: 'running',
    preguntas: [
      {
        id: 'a',
        type: 'multiple',
        question: 'First prompt',
        options: [
          { id: 0, label: 'First option' },
          { id: 1, label: 'Second option' },
        ],
      },
      { id: 'b', type: 'single', question: 'Second prompt' },
    ],
  }
  context.value = { state, actions: {}, pregunta: state.preguntas[0], isPractica: true, isRanked: false }
})

describe('QuizRunningPhase practice feedback', () => {
  it('announces partial hits politely and keeps a single primary action', () => {
    state.answers = { a: [0] }
    context.value.resultado = {
      id: 'a',
      unitName: 'U',
      correcta: false,
      respuestaCorrecta: [0, 1],
      explicacion: 'Revisá `tmpfs`.',
    }
    const markup = renderToStaticMarkup(<QuizRunningPhase />)
    expect(markup).toContain('Casi: acertaste 1 de 2')
    expect(markup).toContain('aria-live="polite"')
    expect(markup).toContain('tmpfs</code>')
    expect(markup).toContain('Siguiente')
  })

  it('shows Verificar as the primary action and skipping as a quiet secondary option', () => {
    context.value.resultado = undefined
    const markup = renderToStaticMarkup(<QuizRunningPhase />)
    expect(markup).toContain('Verificar')
    expect(markup).toContain('Avanzar sin verificar')
    expect(markup).toContain('min-w-36')
  })
})
