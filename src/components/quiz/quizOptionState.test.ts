import { describe, expect, it } from 'vitest'
import { answerTone, countMultipleHits, optionFeedback, optionLetter, trimTrailingPeriod } from './quizOptionState'
import type { Resultado } from './quizTypes'

const multiple = (correcta: boolean): Resultado => ({ id: 'q', unitName: 'U1', correcta, respuestaCorrecta: [0, 2], explicacion: '' })
const single = (correcta: boolean): Resultado => ({ id: 'q', unitName: 'U1', correcta, respuestaCorrecta: 1, explicacion: '' })

describe('optionFeedback', () => {
  it('stays idle until the question is verified', () => {
    expect(optionFeedback(undefined, 0, true)).toBe('idle')
  })

  it('distinguishes chosen-correct, missed, chosen-wrong and neutral options', () => {
    const resultado = multiple(false)
    expect(optionFeedback(resultado, 0, true)).toBe('selected-correct')
    expect(optionFeedback(resultado, 2, false)).toBe('missed')
    expect(optionFeedback(resultado, 1, true)).toBe('selected-wrong')
    expect(optionFeedback(resultado, 3, false)).toBe('neutral')
  })

  it('supports true/false answers', () => {
    const resultado: Resultado = { id: 'q', unitName: 'U1', correcta: false, respuestaCorrecta: true, explicacion: '' }
    expect(optionFeedback(resultado, false, true)).toBe('selected-wrong')
    expect(optionFeedback(resultado, true, false)).toBe('missed')
  })
})

describe('answer summaries', () => {
  it('counts hits only for multiple-answer questions', () => {
    expect(countMultipleHits(multiple(false), [0, 1])).toEqual({ hits: 1, total: 2 })
    expect(countMultipleHits(single(false), 0)).toBeNull()
  })

  it('classifies the student answer tone', () => {
    expect(answerTone(multiple(true), [0, 2])).toBe('correct')
    expect(answerTone(multiple(false), [0])).toBe('partial')
    expect(answerTone(multiple(false), [1])).toBe('wrong')
    expect(answerTone(multiple(false), [])).toBe('empty')
    expect(answerTone(single(false), null)).toBe('empty')
    expect(answerTone(single(false), 0)).toBe('wrong')
  })

  it('formats option letters and trims trailing periods', () => {
    expect([0, 1, 2, 3].map(optionLetter)).toEqual(['A', 'B', 'C', 'D'])
    expect(trimTrailingPeriod('Hibernación.')).toBe('Hibernación')
    expect(trimTrailingPeriod('Sin punto')).toBe('Sin punto')
  })
})
