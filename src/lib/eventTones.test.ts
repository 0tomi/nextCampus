import { describe, expect, it } from 'vitest'
import { getEventTone, getEventToneStyle } from './eventTones'

describe('getEventTone', () => {
  it.each(['Examen', 'Parcial', 'Final', 'Recuperatorio', 'examen'])(
    'classifies %s as an exam',
    (tipo) => {
      expect(getEventTone(tipo)).toBe('red')
    },
  )

  it.each(['Trabajo Práctico', 'trabajo practico', 'trabajo-practico', 'TP', 'Entrega'])(
    'classifies %s as an assignment',
    (tipo) => {
      expect(getEventTone(tipo)).toBe('yellow')
    },
  )

  it.each(['Exposición', 'exposicion', 'Clase', 'Coloquio'])(
    'classifies %s with the default tone',
    (tipo) => {
      expect(getEventTone(tipo)).toBe('emerald')
    },
  )

  it.each([null, undefined, '', '   '])('returns null for an empty type (%s)', (tipo) => {
    expect(getEventTone(tipo)).toBeNull()
  })
})

describe('getEventToneStyle', () => {
  it('shares the tone classification with the desktop calendar', () => {
    expect(getEventToneStyle('Parcial')).toEqual(getEventToneStyle('Examen'))
    expect(getEventToneStyle('Final')).toEqual(getEventToneStyle('Examen'))
    expect(getEventToneStyle('Entrega')).toEqual(getEventToneStyle('Trabajo Práctico'))
    expect(getEventToneStyle('Parcial')).not.toEqual(getEventToneStyle('Clase'))
    expect(getEventToneStyle('Entrega')).not.toEqual(getEventToneStyle('Clase'))
  })

  it('falls back to a neutral tone when the type is empty', () => {
    expect(getEventToneStyle(null)).toEqual(getEventToneStyle(''))
    expect(getEventToneStyle(null)).not.toEqual(getEventToneStyle('Clase'))
  })
})
