import type { Resultado, UserAnswer } from './quizTypes'

/**
 * Estado visual de una opción una vez verificada la pregunta.
 * - selected-correct: la elegiste y es correcta.
 * - missed: era correcta pero no la marcaste.
 * - selected-wrong: la elegiste y es incorrecta.
 * - neutral: no la elegiste y no era correcta.
 */
export type OptionFeedback = 'idle' | 'selected-correct' | 'missed' | 'selected-wrong' | 'neutral'

export type AnswerTone = 'correct' | 'partial' | 'wrong' | 'empty'

function isCorrectValue(correcta: Resultado['respuestaCorrecta'], value: number | boolean) {
  return Array.isArray(correcta) ? typeof value === 'number' && correcta.includes(value) : correcta === value
}

export function optionFeedback(resultado: Resultado | undefined, value: number | boolean, selected: boolean): OptionFeedback {
  if (!resultado) return 'idle'
  if (isCorrectValue(resultado.respuestaCorrecta, value)) return selected ? 'selected-correct' : 'missed'
  return selected ? 'selected-wrong' : 'neutral'
}

function isEmptyAnswer(answer: UserAnswer | undefined) {
  return answer === null || answer === undefined || (Array.isArray(answer) && answer.length === 0)
}

/** Aciertos sobre el total de opciones correctas (solo preguntas con varias respuestas). */
export function countMultipleHits(resultado: Resultado, answer: UserAnswer | undefined) {
  const correcta = resultado.respuestaCorrecta
  if (!Array.isArray(correcta)) return null
  const selected = Array.isArray(answer) ? answer : []
  const hits = selected.filter((value) => correcta.includes(value)).length
  return { hits, total: correcta.length }
}

export function answerTone(resultado: Resultado, answer: UserAnswer | undefined): AnswerTone {
  if (resultado.correcta) return 'correct'
  if (isEmptyAnswer(answer)) return 'empty'
  const multiple = countMultipleHits(resultado, answer)
  if (multiple && multiple.hits > 0) return 'partial'
  return 'wrong'
}

/** Letra visible de cada opción: A, B, C… */
export function optionLetter(index: number) {
  return String.fromCharCode(65 + index)
}

/** Quita el punto final para poder listar varias respuestas sin "Hibernación., …". */
export function trimTrailingPeriod(label: string) {
  return label.trim().replace(/\.+$/, '')
}
