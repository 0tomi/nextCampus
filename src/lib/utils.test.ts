import { describe, expect, it } from 'vitest'
import { formatDate, formatDayMonth, formatEventDate, formatEventDateTime } from './utils'

describe('date formatting', () => {
  it('formats instants in Argentina time regardless of the runtime time zone', () => {
    // 02:30 UTC del 1 de marzo es todavía 28 de febrero en Argentina (UTC-3).
    expect(formatDate('2026-03-01T02:30:00.000Z')).toBe(formatDate('2026-02-28T15:00:00.000Z'))
    expect(formatDate('2026-03-01T02:30:00.000Z')).toMatch(/28/)
  })

  it('keeps calendar days stable for "YYYY-MM-DD" keys', () => {
    expect(formatEventDate('2026-05-29')).toMatch(/29/)
    expect(formatEventDate('2026-01-01')).toMatch(/2026/)
    expect(formatEventDate('2026-01-01')).toMatch(/01/)
  })

  it('appends the time only when the event has one', () => {
    expect(formatEventDateTime('2026-05-29', '14:30')).toBe(`${formatEventDate('2026-05-29')} · 14:30`)
    expect(formatEventDateTime('2026-05-29', null)).toBe(formatEventDate('2026-05-29'))
  })

  it('formats day and month as DD/MM', () => {
    expect(formatDayMonth('2026-07-04')).toBe('04/07')
  })
})
