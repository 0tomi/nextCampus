import { describe, expect, it } from 'vitest'
import { createInitialQuizState, orderQuestionsForReview, quizReducer, type QuizState } from './quizReducer'

const preguntas = Array.from({ length: 12 }, (_, index) => ({ id: String(index), type: 'single' as const, question: String(index) }))
const start = () => quizReducer(createInitialQuizState([]), { type: 'START_SUCCESS', preguntas, timeLeft: null, examDeadline: null })
const verify = (state: QuizState, correcta = true, id = preguntas[state.index].id) => quizReducer(state, {
  type: 'VERIFY_SUCCESS', resultado: { id, correcta, respuestaCorrecta: 1, explicacion: '', unitName: 'Unit' },
})
const next = (state: QuizState) => quizReducer(state, { type: 'NEXT_INDEX' })

describe('practice streak', () => {
  it('announces 3, 5, 7 consecutive correct answers and clears notices on navigation', () => {
    let state = start()
    for (let count = 1; count <= 7; count++) {
      state = verify(state)
      expect(state.practiceStreak).toBe(count)
      expect(state.streakNotice).toBe(count >= 3 && count % 2 === 1 ? count : null)
      state = next(state)
      expect(state.streakNotice).toBeNull()
    }
  })

  it('resets on errors and skipped unverified questions, then can reach another milestone', () => {
    let state = next(verify(next(verify(start()))))
    state = verify(state, false)
    expect(state.practiceStreak).toBe(0)
    state = next(state)
    for (let i = 0; i < 3; i++) state = next(verify(state))
    expect(state.practiceStreak).toBe(3)
    state = next(state)
    expect(state.practiceStreak).toBe(0)
    for (let i = 0; i < 3; i++) state = next(verify(state))
    expect(state.practiceStreak).toBe(3)
  })

  it('does not count duplicate corrections or revisiting old questions', () => {
    let state = verify(start())
    expect(verify(state)).toBe(state)
    const duplicateRequest = quizReducer(state, { type: 'VERIFY_REQUEST' })
    expect(verify(duplicateRequest)).toMatchObject({ practiceStreak: 1, loading: false })
    state = verify(next(state))
    state = quizReducer(state, { type: 'PREV_INDEX' })
    expect(verify(state)).toBe(state)
    state = next(next(state))
    expect(verify(state).practiceStreak).toBe(3)
  })

  it('clears streak state on reset/start and ignores late verification after finish', () => {
    let state = verify(start())
    state = quizReducer(state, { type: 'FINISH_SUCCESS', resultados: state.resultados })
    expect(verify(state)).toBe(state)
    state = quizReducer(state, { type: 'RESET' })
    expect(state.practiceStreak).toBe(0)
    expect(state.streakNotice).toBeNull()
    expect(verify(state, true, '0')).toBe(state)
  })
})

it('preserves server-anchored ranked timing across ready/entry/navigation and clears on reset', () => {
  const rankedTiming = { elapsedAtSyncMs: 3000, syncedAtMs: 10_000 }
  let state = quizReducer(createInitialQuizState([]), { type: 'RANKED_READY_SUCCESS', preguntas, rankedAttemptId: 'attempt', rankedName: 'Name', rankedTiming })
  expect(state.rankedTiming).toEqual(rankedTiming)
  state = quizReducer(state, { type: 'ENTER_RANKED_SUCCESS' })
  state = next(state)
  expect(state.rankedTiming).toEqual(rankedTiming)
  expect(quizReducer(state, { type: 'RESET' }).rankedTiming).toBeNull()
})

it('preserves the exam deadline while answering and navigating, and rejects old ticks', () => {
  let state = quizReducer(createInitialQuizState([]), {
    type: 'START_SUCCESS', preguntas: [], timeLeft: 60, examDeadline: 60_000,
  })
  state = quizReducer(state, { type: 'SET_ANSWER', questionId: 'q1', answer: 0 })
  state = quizReducer(state, { type: 'NEXT_INDEX' })
  state = quizReducer(state, { type: 'PREV_INDEX' })
  expect(state.examDeadline).toBe(60_000)
  state = quizReducer(state, { type: 'TICK', timeLeft: 12, examDeadline: 60_000 })
  expect(state.timeLeft).toBe(12)
  state = quizReducer(state, { type: 'RESET' })
  expect(state.examDeadline).toBeNull()
  state = quizReducer(state, {
    type: 'START_SUCCESS', preguntas: [], timeLeft: 120, examDeadline: 180_000,
  })
  expect(quizReducer(state, { type: 'TICK', timeLeft: 0, examDeadline: 60_000 })).toBe(state)
  expect(state.timeLeft).toBe(120)
})

describe('results review order', () => {
  it('lists wrong and unanswered questions first, keeping original order and numbers', () => {
    const questions = ['a', 'b', 'c', 'd'].map((id) => ({ id, type: 'single' as const, question: id }))
    const resultado = (id: string, correcta: boolean) => ({ id, correcta, unitName: 'Unit', explicacion: '', respuestaCorrecta: 0 })
    const ordered = orderQuestionsForReview(questions, { a: resultado('a', true), b: resultado('b', false), d: resultado('d', true) })
    expect(ordered.map(({ question, index }) => [question.id, index + 1])).toEqual([['b', 2], ['c', 3], ['a', 1], ['d', 4]])
  })

  it('keeps the original order when every answer is correct', () => {
    const questions = ['a', 'b'].map((id) => ({ id, type: 'single' as const, question: id }))
    const resultados = Object.fromEntries(questions.map(({ id }) => [id, { id, correcta: true, unitName: 'Unit', explicacion: '', respuestaCorrecta: 0 }]))
    expect(orderQuestionsForReview(questions, resultados).map(({ index }) => index)).toEqual([0, 1])
  })
})
