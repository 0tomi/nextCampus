import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { CampusHeaderBrand } from '@/components/shell/CampusHeaderBrand'

interface AppTopbarProps {
  backHref: string
  /** Texto completo del enlace de regreso (desde `sm`). */
  backLabel: string
  /** Texto corto en mobile; por defecto "Volver". */
  mobileBackLabel?: string
}

export function AppTopbar({ backHref, backLabel, mobileBackLabel = 'Volver' }: AppTopbarProps) {
  return (
    <header className="sticky top-0 z-40 h-[calc(4rem+env(safe-area-inset-top))] border-b border-white/6 bg-surface-1/80 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6">
        <CampusHeaderBrand compact />
        <Link
          href={backHref}
          className="-mr-3 inline-flex min-h-11 min-w-0 items-center gap-2 whitespace-nowrap px-3 text-sm font-semibold text-white/56 transition-colors duration-150 ease-out hover:text-white"
        >
          <ArrowLeft className="size-4 shrink-0" />
          <span className="sm:hidden">{mobileBackLabel}</span>
          <span className="hidden truncate sm:inline">{backLabel}</span>
        </Link>
      </div>
    </header>
  )
}
