import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { Download, FileText, Maximize2, Minimize2, PlayCircle } from 'lucide-react'
import type { RecursoViewVariant } from './types'

export function HtmlResource({
  recursoId,
  title,
  variant,
  apunteHref,
  loadMode,
}: {
  recursoId: string
  title: string
  variant: RecursoViewVariant
  apunteHref?: string
  loadMode: 'auto' | 'on-click'
}) {
  if (variant === 'wide') {
    return <HtmlPreviewIframe recursoId={recursoId} titulo={title} />
  }

  return <HtmlPreviewCard href={apunteHref} title={title} recursoId={recursoId} loadMode={loadMode} variant={variant} />
}

function HtmlPreviewCard({
  title,
  recursoId,
  loadMode,
  variant,
}: {
  href?: string
  title: string
  recursoId: string
  loadMode: 'auto' | 'on-click'
  variant: RecursoViewVariant
}) {
  const [shouldLoad, setShouldLoad] = useState(loadMode === 'auto')

  if (!shouldLoad) {
    return <HtmlPreviewPlaceholder title={title} onLoad={() => setShouldLoad(true)} variant={variant} />
  }

  return <HtmlPreviewIframe recursoId={recursoId} titulo={title} compact tile={variant === 'content-card'} />
}

function HtmlPreviewPlaceholder({
  title,
  onLoad,
  variant,
}: {
  title: string
  onLoad: () => void
  variant: RecursoViewVariant
}) {
  return (
    <div className={[
      'relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-cyan-300/10 bg-[radial-gradient(circle_at_top,rgba(103,232,249,0.12),transparent_42%),linear-gradient(135deg,rgba(255,255,255,0.05),rgba(255,255,255,0.015))] p-5 text-center',
      variant === 'content-card' ? 'h-full min-h-0' : 'h-[280px] min-h-[280px] sm:h-[320px]',
    ].join(' ')}>
      <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/25 to-transparent" />
      <FileText className="size-8 text-cyan-100/70" aria-hidden="true" />
      <p className="mt-4 text-[11px] font-black uppercase tracking-[0.22em] text-cyan-100/55">
        Apunte interactivo
      </p>
      <h4 className="mt-2 max-w-sm break-words text-base font-black leading-tight text-white">
        {title}
      </h4>
      <p className="mt-3 max-w-xs text-sm leading-6 text-white/52">
        Tocá para abrir la vista previa.
      </p>
      <button
        type="button"
        onClick={onLoad}
        className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-4 py-2.5 text-sm font-bold text-cyan-50 transition-colors hover:bg-cyan-300/15 hover:text-white"
      >
        <PlayCircle className="size-4" aria-hidden="true" />
        Ver apunte interactivo
      </button>
    </div>
  )
}

function HtmlPreviewIframe({
  recursoId,
  titulo,
  compact = false,
  tile = false,
}: {
  recursoId: string
  titulo: string
  compact?: boolean
  tile?: boolean
}) {
  const [isLoading, setIsLoading] = useState(true)
  const [isExpanded, setIsExpanded] = useState(false)
  const [animate, setAnimate] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const handleExpand = () => {
    setIsExpanded(true)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setAnimate(true)
      })
    })
  }

  const handleReduce = useCallback(() => {
    setAnimate(false)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setIsExpanded(false)
    }, 250)
  }, [])

  const reduceFromEscape = useEffectEvent(() => {
    handleReduce()
  })

  const clearReduceTimer = useEffectEvent(() => {
    const timer = timerRef.current
    if (timer) clearTimeout(timer)
  })

  useEffect(() => {
    if (!isExpanded) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') reduceFromEscape()
    }
    window.addEventListener('keydown', handleKeyDown)

    // Lock viewport scroll — position:fixed on body is the cross-browser
    // way to truly prevent scroll on mobile (iOS Safari ignores overflow:hidden
    // on body alone; Android Chrome handles it but the fixed trick is harmless).
    const scrollY = window.scrollY
    const htmlEl = document.documentElement
    const saved = {
      htmlOverflow: htmlEl.style.overflow,
      bodyOverflow: document.body.style.overflow,
      bodyPosition: document.body.style.position,
      bodyTop: document.body.style.top,
      bodyWidth: document.body.style.width,
    }

    htmlEl.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      htmlEl.style.overflow = saved.htmlOverflow
      document.body.style.overflow = saved.bodyOverflow
      document.body.style.position = saved.bodyPosition
      document.body.style.top = saved.bodyTop
      document.body.style.width = saved.bodyWidth
      window.scrollTo(0, scrollY)
    }
  }, [isExpanded])

  useEffect(() => {
    return () => {
      clearReduceTimer()
    }
  }, [])

  const collapsedClassName = tile
    ? 'relative size-full overflow-hidden rounded-xl border border-white/5 bg-surface-1'
    : compact
    ? 'relative h-[280px] min-h-[280px] w-full overflow-hidden rounded-xl border border-white/5 bg-surface-1 sm:h-[320px]'
    : 'relative w-full h-[70vh] min-h-[500px] sm:min-h-[750px] rounded-xl overflow-hidden border border-white/5 bg-surface-1'

  return (
    <>
      {isExpanded && (
        <div
          className={`fixed inset-0 z-40 touch-none overscroll-none bg-black/85 backdrop-blur-sm transition-opacity duration-250 ease-out motion-reduce:transition-none ${
            animate ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={handleReduce}
          role="presentation"
        />
      )}

      <div
        className={
          isExpanded
            ? `fixed inset-0 z-50 flex flex-col bg-[#101010] p-0 overflow-hidden transition-[opacity,transform,translate,scale] duration-250 ease-out motion-reduce:transition-[opacity] sm:inset-4 sm:rounded-2xl sm:border sm:border-white/10 sm:shadow-[0_24px_64px_rgba(0,0,0,0.8)] md:inset-6 ${
                animate ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-[0.97] translate-y-2'
              }`
            : collapsedClassName
        }
      >
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-black/35 backdrop-blur-sm transition-opacity duration-300 z-20">
            <div className="size-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
            <p className="mt-3 text-xs font-semibold text-white/55 tracking-wide">
              Cargando apunte…
            </p>
          </div>
        )}

        {isExpanded && (
          <div className="absolute top-3.5 right-3.5 z-30 flex items-center gap-2">
            <a
              href={`/api/apuntes/recursos/${recursoId}/preview?download=1`}
              download
              className="cursor-pointer relative inline-flex h-[34px] items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-black/60 px-2.5 text-xs font-semibold text-white/90 opacity-80 shadow-lg backdrop-blur-md transition-[background-color,border-color,opacity] duration-150 ease-out select-none after:absolute after:-inset-1 after:content-[''] hover:border-white/20 hover:bg-black/80 hover:opacity-100"
              aria-label="Descargar apunte"
            >
              <Download className="size-4 shrink-0" />
              <span className="hidden whitespace-nowrap sm:inline">
                Descargar
              </span>
            </a>
            <button
              type="button"
              onClick={handleReduce}
              className="cursor-pointer relative inline-flex h-[34px] items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-black/60 px-2.5 text-xs font-semibold text-white/90 opacity-80 shadow-lg backdrop-blur-md transition-[background-color,border-color,opacity] duration-150 ease-out select-none after:absolute after:-inset-1 after:content-[''] hover:border-white/20 hover:bg-black/80 hover:opacity-100"
              aria-label="Reducir apunte"
            >
              <Minimize2 className="size-4 shrink-0" />
              <span className="hidden whitespace-nowrap sm:inline">
                Reducir
              </span>
            </button>
          </div>
        )}

        {!isExpanded && !isLoading && (
          <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-2">
            <a
              href={`/api/apuntes/recursos/${recursoId}/preview?download=1`}
              download
              className="cursor-pointer relative inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-xs font-semibold text-white/90 shadow-lg backdrop-blur-md transition-[background-color,border-color,color] duration-150 ease-out after:absolute after:-inset-1 after:content-[''] hover:border-white/20 hover:bg-black/80 hover:text-white"
              aria-label="Descargar apunte"
            >
              <Download className="size-3.5" />
              <span>Descargar</span>
            </a>
            <button
              type="button"
              onClick={handleExpand}
              className="cursor-pointer relative inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-xs font-semibold text-white/90 shadow-lg backdrop-blur-md transition-[background-color,border-color,color] duration-150 ease-out after:absolute after:-inset-1 after:content-[''] hover:border-white/20 hover:bg-black/80 hover:text-white"
              aria-label="Expandir apunte"
            >
              <Maximize2 className="size-3.5" />
              <span>Expandir</span>
            </button>
          </div>
        )}

        <div className={isExpanded ? 'flex-1 min-h-0 w-full' : 'size-full'}>
          <iframe
            src={`/api/apuntes/recursos/${recursoId}/preview`}
            className={`block size-full rounded-xl bg-black/20 transition-opacity duration-300 ${
              isExpanded ? 'border-none' : 'border border-white/5'
            } ${isLoading ? 'opacity-0' : 'opacity-100'}`}
            loading="lazy"
            sandbox="allow-scripts"
            title={titulo}
            onLoad={() => setIsLoading(false)}
          />
        </div>
      </div>
    </>
  )
}
