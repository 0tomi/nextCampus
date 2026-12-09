import { LinkFavicon } from '@/components/ui/LinkFavicon'

export type YearLinkDTO = {
  id: string
  label: string
  url: string
  orden: number
}

// Solo permitimos enlaces http(s): evita vectores como `javascript:` en el href.
function isSafeUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim())
}

const LINK_HUB_HOSTS = ['taplink.cc', 'linktr.ee', 'linktree.com', 'bio.link', 'beacons.ai']

/**
 * Evita mostrar direcciones crudas: si la etiqueta es una URL, la reemplaza
 * por un texto legible ("Todos los links" para páginas de enlaces).
 */
export function getYearLinkLabel(link: Pick<YearLinkDTO, 'label' | 'url'>): string {
  const label = link.label.trim()
  if (label && !/^https?:\/\//i.test(label) && !/^www\./i.test(label)) return label

  try {
    const host = new URL(link.url.trim()).hostname.replace(/^www\./, '')
    if (LINK_HUB_HOSTS.some((hub) => host === hub || host.endsWith(`.${hub}`))) return 'Todos los links'
    return host
  } catch {
    return 'Abrir enlace'
  }
}

export function YearResourceLinks({ links }: { links: readonly YearLinkDTO[] }) {
  const safeLinks = links.filter((link) => isSafeUrl(link.url))
  if (safeLinks.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      {safeLinks.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex cursor-pointer items-center gap-2 rounded border border-white/10 bg-surface-1 min-h-11 px-4 py-2 text-sm font-semibold text-white/80 transition-colors duration-150 ease-out hover:bg-white/10 hover:text-white"
        >
          <LinkFavicon url={link.url} className="size-5 rounded-sm" />
          {getYearLinkLabel(link)}
        </a>
      ))}
    </div>
  )
}
