import type { SubjectLinkDTO } from '@/lib/subjectLinks'
import { LinkFavicon } from '@/components/ui/LinkFavicon'

// Solo permitimos enlaces http(s): evita vectores como `javascript:` en el href.
function isSafeUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim())
}

export function SubjectLinkButtons({
  links,
  variant,
}: {
  links: SubjectLinkDTO[]
  variant: 'desktop' | 'mobile'
}) {
  const safeLinks = links.filter((link) => isSafeUrl(link.url))
  if (safeLinks.length === 0) return null

  return (
    <>
      {safeLinks.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={
            variant === 'desktop'
              ? 'inline-flex cursor-pointer items-center gap-2 rounded border border-white/10 bg-surface-1 px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white'
              : 'inline-flex h-11 min-w-0 max-w-full cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-[13px] font-bold text-white transition-colors duration-150 ease-out hover:bg-white/10'
          }
        >
          <LinkFavicon url={link.url} className="size-5 shrink-0 rounded-sm" />
          <span className="truncate">{link.label}</span>
        </a>
      ))}
    </>
  )
}
