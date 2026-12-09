import { useEffect, useRef } from 'react'
import type { ApunteFull } from '@/components/admin/ApunteModal'

/**
 * Typed bus used by inline admin buttons to open the modals mounted by the
 * page admin overlays (subject and year pages). Each entry maps a modal name
 * to the payload its listener receives.
 */
export interface AdminModalPayloads {
  'upload-bank': undefined
  'new-apunte': undefined
  'new-event': undefined
  'new-commission': undefined
  'edit-subject': undefined
  'edit-year': undefined
  'delete-year': undefined
  'edit-apunte': { apunte: ApunteFull }
}

export type AdminModalName = keyof AdminModalPayloads

export type AdminModalWithoutPayload = {
  [K in AdminModalName]: AdminModalPayloads[K] extends undefined ? K : never
}[AdminModalName]

type AdminModalWithPayload = Exclude<AdminModalName, AdminModalWithoutPayload>

export type AdminModalHandlers = {
  [K in AdminModalName]?: (payload: AdminModalPayloads[K]) => void
}

function toEventName(name: AdminModalName) {
  return `open-admin-modal-${name}`
}

export function openAdminModal(name: AdminModalWithoutPayload): void
export function openAdminModal<K extends AdminModalWithPayload>(
  name: K,
  payload: AdminModalPayloads[K],
): void
export function openAdminModal(name: AdminModalName, payload?: unknown): void {
  window.dispatchEvent(new CustomEvent(toEventName(name), { detail: payload }))
}

/**
 * Subscribes the given handlers to the admin modal bus for the lifetime of the
 * component. Handlers can change between renders without re-subscribing.
 */
export function useAdminModalListeners(handlers: AdminModalHandlers): void {
  const handlersRef = useRef(handlers)
  const subscribedNames = Object.keys(handlers).sort().join('|')

  useEffect(() => {
    handlersRef.current = handlers
  })

  useEffect(() => {
    if (!subscribedNames) return
    const names = subscribedNames.split('|') as AdminModalName[]
    const listeners = names.map((name) => {
      const listener = (event: Event) => {
        const handler = handlersRef.current[name] as
          | ((payload: unknown) => void)
          | undefined
        handler?.((event as CustomEvent<unknown>).detail)
      }
      window.addEventListener(toEventName(name), listener)
      return { name, listener }
    })

    return () => {
      for (const { name, listener } of listeners) {
        window.removeEventListener(toEventName(name), listener)
      }
    }
  }, [subscribedNames])
}
