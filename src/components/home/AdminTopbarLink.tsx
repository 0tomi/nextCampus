'use client'

import Link from 'next/link'
import { Shield } from 'lucide-react'
import { useAdminSessionContext } from '@/components/admin/AdminSessionProvider'

/** Acceso al panel de gestión: solo visible para cuentas administradoras. */
export function AdminTopbarLink() {
  const session = useAdminSessionContext()
  if (session?.isAdmin !== true) return null

  return (
    <Link
      href="/admin"
      prefetch={false}
      className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-white/10 bg-transparent px-4 py-2 text-sm font-medium text-white/70 transition-colors duration-150 ease-out hover:bg-white/5 hover:text-white"
    >
      <Shield className="size-4" />
      Admin
    </Link>
  )
}
