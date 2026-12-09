import { describe, expect, it } from 'vitest'
import { getYearLinkLabel } from './YearResourceLinks'

describe('getYearLinkLabel', () => {
  it('keeps human labels', () => {
    expect(getYearLinkLabel({ label: 'Grupo de WhatsApp', url: 'https://chat.whatsapp.com/x' })).toBe('Grupo de WhatsApp')
  })

  it('replaces raw link-hub URLs with a friendly label', () => {
    expect(getYearLinkLabel({ label: 'https://taplink.cc/linksfcyt', url: 'https://taplink.cc/linksfcyt' })).toBe('Todos los links')
    expect(getYearLinkLabel({ label: '', url: 'https://linktr.ee/algo' })).toBe('Todos los links')
  })

  it('falls back to the site name for other raw URLs', () => {
    expect(getYearLinkLabel({ label: 'https://www.fcyt.uader.edu.ar/x', url: 'https://www.fcyt.uader.edu.ar/x' })).toBe('fcyt.uader.edu.ar')
  })
})
