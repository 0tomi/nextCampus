'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'
import { consumePreferencesNotice } from '@/lib/preferences-notice'

export function PreferencesSavedNotice() {
  useEffect(() => {
    const message = consumePreferencesNotice()
    if (message) toast.success(message)
  }, [])

  return null
}
