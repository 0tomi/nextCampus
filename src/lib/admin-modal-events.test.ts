import { afterEach, describe, expect, it, vi } from 'vitest'
import { openAdminModal } from './admin-modal-events'

afterEach(() => vi.unstubAllGlobals())

describe('openAdminModal', () => {
  it('dispatches the modal event with its typed payload', () => {
    const target = new EventTarget()
    vi.stubGlobal('window', target)
    const received: unknown[] = []
    target.addEventListener('open-admin-modal-edit-apunte', (event) => {
      received.push((event as CustomEvent).detail)
    })

    const apunte = { id: 'apunte-1' } as never
    openAdminModal('edit-apunte', { apunte })

    expect(received).toEqual([{ apunte }])
  })

  it('dispatches modals without payload', () => {
    const target = new EventTarget()
    vi.stubGlobal('window', target)
    const listener = vi.fn()
    target.addEventListener('open-admin-modal-new-event', listener)

    openAdminModal('new-event')

    expect(listener).toHaveBeenCalledTimes(1)
  })
})
