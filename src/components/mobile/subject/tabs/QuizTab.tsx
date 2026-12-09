'use client'

import Link from 'next/link'
import { Sparkles, ArrowRight, Plus } from 'lucide-react'
import { getYearColorClasses } from '@/lib/yearColors'
import { AdminControls } from '@/components/admin/AdminControls'
import { buildSubjectQuizHref } from '@/components/mobile/shared/subjectRoutes'

export function QuizTab({
  subjectSlug,
  subjectName,
  yearSlug,
  yearColor,
  yearId,
  hasQuiz = true,
}: {
  subjectSlug: string
  subjectName: string
  yearSlug: string
  yearColor?: string | null
  yearId: string
  hasQuiz?: boolean
}) {
  const colors = getYearColorClasses({ slug: yearSlug, color: yearColor })
  return (
    <div className="px-[18px] flex flex-col gap-3" style={colors.style}>
      <div className="bg-[#1a1a1a] border border-white/5 rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span className={['flex items-center justify-center size-11 shrink-0 rounded-md bg-gradient-to-br', colors.badgeClassName].join(' ')}>
            <Sparkles size={18} strokeWidth={2.4} />
          </span>
          <div>
            <h3 className="text-base font-black text-white leading-tight">
              Quiz de {subjectName}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-white/55">
              {hasQuiz
                ? 'Practicá con bancos de preguntas en modo práctica (con explicaciones) o examen.'
                : 'Todavía no hay preguntas para esta materia. Cuando se carguen, vas a poder practicar acá.'}
            </p>
          </div>
        </div>
        {hasQuiz ? (
          <Link
            href={buildSubjectQuizHref({ yearSlug, subjectSlug })}
            className={['flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-gradient-to-r text-sm font-bold text-white transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100', colors.badgeClassName].join(' ')}
          >
            Empezar quiz
            <ArrowRight size={16} strokeWidth={2.5} />
          </Link>
        ) : (
          <span className="flex h-11 items-center justify-center rounded-md border border-white/10 text-xs font-bold uppercase tracking-[0.18em] text-white/52">
            Próximamente
          </span>
        )}

        <AdminControls yearId={yearId} noWrapper>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-admin-modal-upload-bank'))}
            className="flex items-center justify-center gap-2 h-11 rounded-md bg-white/[0.04] border border-white/10 text-sm font-bold text-white cursor-pointer hover:bg-white/10 transition-colors"
          >
            <Plus size={16} strokeWidth={2.5} />
            Subir banco de preguntas
          </button>
        </AdminControls>
      </div>
    </div>
  )
}
