import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { OptionButton } from './OptionButton'
import { AnswerSummary } from './AnswerSummary'
import { shortcutToOptionIndex } from './useQuizKeyboardShortcuts'

const render = (props: Partial<Parameters<typeof OptionButton>[0]> = {}) =>
  renderToStaticMarkup(
    <OptionButton label="Usar `tmpfs`" index={1} selected={false} feedback="idle" disabled={false} onClick={() => {}} {...props} />,
  )

describe('OptionButton', () => {
  it('shows the option letter and renders inline code', () => {
    const markup = render()
    expect(markup).toContain('>B</span>')
    expect(markup).toContain('<code')
    expect(markup).toContain('tmpfs</code>')
    expect(markup).not.toContain('`')
  })

  it('marks each verified state with more than color', () => {
    expect(render({ feedback: 'selected-correct', selected: true })).toContain('La elegiste y es correcta')
    expect(render({ feedback: 'selected-wrong', selected: true })).toContain('La elegiste y es incorrecta')
    const missed = render({ feedback: 'missed' })
    expect(missed).toContain('Faltó')
    expect(missed).toContain('border-dashed')
    expect(missed).toContain('Te faltó marcarla')
  })

  it('keeps a fixed 1px border and reserves the icon slot in every state', () => {
    for (const feedback of ['idle', 'selected-correct', 'missed', 'selected-wrong', 'neutral'] as const) {
      const markup = render({ feedback })
      expect(markup).toMatch(/class="[^"]*\bborder\b/)
      expect(markup).toContain('flex size-4 shrink-0')
    }
  })
})

describe('AnswerSummary', () => {
  const question = {
    id: 'q',
    type: 'multiple' as const,
    question: '¿Cuáles?',
    options: [
      { id: 0, label: 'Hibernación.' },
      { id: 1, label: 'La cantidad de memoria.' },
      { id: 2, label: 'Otra.' },
    ],
  }

  it('shows the student answer with a partial tone and lists answers without stray periods', () => {
    const markup = renderToStaticMarkup(
      <AnswerSummary
        question={question}
        resultado={{ id: 'q', unitName: 'U', correcta: false, respuestaCorrecta: [0, 1], explicacion: '' }}
        userAnswer={[0]}
      />,
    )
    expect(markup).toContain('Tu respuesta:')
    expect(markup).toContain('text-amber-300')
    expect(markup).toContain('Respuesta correcta:')
    expect(markup).toContain('<li>')
    expect(markup).not.toContain('Hibernación.,')
    expect(markup).not.toContain('Hibernación.</span></li>')
  })

  it('reports unanswered questions', () => {
    const markup = renderToStaticMarkup(
      <AnswerSummary question={question} resultado={{ id: 'q', unitName: 'U', correcta: false, respuestaCorrecta: [2], explicacion: '' }} />,
    )
    expect(markup).toContain('Sin responder')
  })
})

describe('shortcutToOptionIndex', () => {
  it('accepts letters and numbers', () => {
    expect(shortcutToOptionIndex('a')).toBe(0)
    expect(shortcutToOptionIndex('C')).toBe(2)
    expect(shortcutToOptionIndex('2')).toBe(1)
    expect(shortcutToOptionIndex('Enter')).toBeNull()
  })
})
