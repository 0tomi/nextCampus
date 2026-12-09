import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { renderEventContent } from './EventCalendar'

describe('renderEventContent', () => {
  it('renders a chip for regular events', () => {
    const html = renderToStaticMarkup(<>{renderEventContent({ event: { title: 'Parcial' } })}</>)
    expect(html).toContain('fc-event-chip')
    expect(html).toContain('Parcial')
  })

  it('renders nothing for background periods so day numbers stay visible', () => {
    expect(renderEventContent({ event: { title: 'Mesas', display: 'background' } })).toBeNull()
    expect(renderEventContent({ event: { title: 'Mesas', classNames: ['fc-bg-periodo'] } })).toBeNull()
  })
})
