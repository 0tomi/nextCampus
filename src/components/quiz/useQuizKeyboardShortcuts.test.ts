import { describe, expect, it } from 'vitest'
import type { PublicQuestion, Resultado } from './quizTypes'
import { isActivatableTarget, isEditableTarget, resolveQuizShortcut } from './useQuizKeyboardShortcuts'

const single: PublicQuestion = {
  id: 'q1',
  type: 'single',
  question: 'Prompt',
  options: [
    { id: 0, label: 'First' },
    { id: 1, label: 'Second' },
  ],
}
const trueFalse: PublicQuestion = { id: 'q2', type: 'truefalse', question: 'Prompt' }

function key(k: string, overrides: Partial<KeyboardEvent> = {}) {
  return {
    key: k,
    defaultPrevented: false,
    repeat: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    target: null,
    ...overrides,
  } as Pick<KeyboardEvent, 'key' | 'defaultPrevented' | 'repeat' | 'ctrlKey' | 'metaKey' | 'altKey' | 'target'>
}

const base = {
  answers: {},
  canAdvance: true,
  hasOpenDialog: false,
  index: 1,
  isPractica: false,
  pregunta: single,
  resultado: undefined as Resultado | undefined,
  respondida: true,
}

const editableTarget = {
  closest: (selector: string) => (selector.includes('input') ? {} : null),
} as unknown as EventTarget
const buttonTarget = {
  closest: (selector: string) => (selector.includes('button') ? {} : null),
} as unknown as EventTarget
const plainTarget = { closest: () => null } as unknown as EventTarget

describe('resolveQuizShortcut', () => {
  it('answers, navigates and verifies in the normal flow', () => {
    expect(resolveQuizShortcut(key('b'), base)).toEqual({ type: 'answer', answer: 1 })
    expect(resolveQuizShortcut(key('ArrowLeft'), base)).toEqual({ type: 'previous' })
    expect(resolveQuizShortcut(key('ArrowRight'), base)).toEqual({ type: 'next' })
    expect(resolveQuizShortcut(key('Enter', { target: plainTarget }), { ...base, isPractica: true })).toEqual({
      type: 'verify',
    })
  })

  it('ignores every key while a dialog is open', () => {
    const ctx = { ...base, hasOpenDialog: true }
    for (const k of ['Enter', 'ArrowLeft', 'ArrowRight', 'a', '1']) {
      expect(resolveQuizShortcut(key(k), ctx)).toBeNull()
    }
  })

  it('ignores every key from editable fields, and only Enter/Space from focused buttons', () => {
    expect(resolveQuizShortcut(key('Enter', { target: editableTarget }), base)).toBeNull()
    expect(resolveQuizShortcut(key('a', { target: editableTarget }), base)).toBeNull()
    expect(isEditableTarget(editableTarget)).toBe(true)
    expect(isEditableTarget(buttonTarget)).toBe(false)
    expect(isEditableTarget(null)).toBe(false)

    expect(resolveQuizShortcut(key('Enter', { target: buttonTarget }), base)).toBeNull()
    expect(resolveQuizShortcut(key(' ', { target: buttonTarget }), base)).toBeNull()
    expect(resolveQuizShortcut(key('b', { target: buttonTarget }), base)).toEqual({ type: 'answer', answer: 1 })
    expect(resolveQuizShortcut(key('ArrowRight', { target: buttonTarget }), base)).toEqual({ type: 'next' })
    expect(isActivatableTarget(buttonTarget)).toBe(true)
    expect(isActivatableTarget(plainTarget)).toBe(false)
  })

  it('does not answer true/false questions on Ctrl+F or Ctrl+V', () => {
    const ctx = { ...base, pregunta: trueFalse }
    expect(resolveQuizShortcut(key('f', { ctrlKey: true }), ctx)).toBeNull()
    expect(resolveQuizShortcut(key('v', { ctrlKey: true }), ctx)).toBeNull()
    expect(resolveQuizShortcut(key('v', { metaKey: true }), ctx)).toBeNull()
    expect(resolveQuizShortcut(key('v'), ctx)).toEqual({ type: 'answer', answer: true })
    expect(resolveQuizShortcut(key('F'), ctx)).toEqual({ type: 'answer', answer: false })
  })

  it('does not verify an unanswered practice question on Enter', () => {
    expect(resolveQuizShortcut(key('Enter'), { ...base, isPractica: true, respondida: false })).toBeNull()
  })

  it('ignores repeated, modified and already handled keys', () => {
    expect(resolveQuizShortcut(key('ArrowRight', { repeat: true }), base)).toBeNull()
    expect(resolveQuizShortcut(key('Enter', { altKey: true }), base)).toBeNull()
    expect(resolveQuizShortcut(key('Enter', { defaultPrevented: true }), base)).toBeNull()
  })
})
