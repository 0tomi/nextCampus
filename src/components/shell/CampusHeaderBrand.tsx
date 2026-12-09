import Image from 'next/image'
import Link from 'next/link'
import { APP_INSTITUTION, APP_NAME } from '@/lib/brand'
import { cn } from '@/lib/utils'

interface CampusHeaderBrandProps {
  /** En mobile muestra solo el ícono, para dejar lugar a las acciones. */
  compact?: boolean
}

export function CampusHeaderBrand({ compact = false }: CampusHeaderBrandProps) {
  return (
    <Link href="/" aria-label={APP_NAME} className="flex min-w-0 items-center gap-3 text-left">
      <span className="inline-flex size-10 shrink-0 items-center justify-center">
        <Image src="/mascot-icon.svg" alt="" aria-hidden width={40} height={40} className="size-10" />
      </span>
      <div className={cn('min-w-0 items-baseline gap-2', compact ? 'hidden sm:flex' : 'flex')}>
        <span className="truncate text-xl font-bold tracking-tight text-white">
          {APP_NAME}
        </span>
        <span className="hidden text-xs font-semibold uppercase tracking-widest text-white/40 sm:inline">
          {APP_INSTITUTION}
        </span>
      </div>
    </Link>
  )
}
