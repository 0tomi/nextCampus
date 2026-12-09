import Link from 'next/link';
import { ArrowRight, ChevronRight, Target } from 'lucide-react';
import {
  MOBILE_STATUS_CARD as STATUS_CARD,
  MOBILE_STATUS_LABELS as STATUS_LABELS,
  STATUS_ACTION_LABELS,
  YEAR_LABELS,
} from '@/lib/domain/mapa/mapaConstants';
import { canOpenSubjectPage, getMissingCorrelatives, getSubjectName, getUnlocks } from '@/lib/domain/mapa/subjectQueries';
import type { SubjectNode, SubjectStatus } from '@/lib/domain/mapa/types';
import { yearSlugFromNumber } from '@/lib/slug';
import { buildSubjectHref } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { MapaStatusBadge } from '../shared/MapaStatusBadge';
import { SubjectName } from '../SubjectName';

export function RecommendedSubjects({
  recommendedSubjects,
  selectedSubjectSlug,
  onOpenSubject,
}: {
  recommendedSubjects: SubjectNode[];
  selectedSubjectSlug: string;
  onOpenSubject: (subject: SubjectNode) => void;
}) {
  return (
    <section className="px-[18px]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/38">Próximo paso</p>
          <h2 className="mt-1 text-lg font-black text-white">Lo que más te conviene mirar ahora</h2>
        </div>
        <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-amber-50">
          {recommendedSubjects.length}
        </span>
      </div>

      <div className="mt-3 flex gap-3 overflow-x-auto pb-1 scrollbar-none">
        {recommendedSubjects.length === 0 ? (
          <div className="w-full rounded-2xl border border-dashed border-white/10 bg-[#171717] p-4 text-sm text-white/42">
            Cuando marques materias, acá vas a ver qué opciones ya tenés listas para seguir.
          </div>
        ) : (
          recommendedSubjects.map((subject) => (
            <RecommendedSubjectCard
              key={subject.slug}
              subject={subject}
              selected={selectedSubjectSlug === subject.slug}
              onOpen={() => onOpenSubject(subject)}
            />
          ))
        )}
      </div>
    </section>
  );
}

function RecommendedSubjectCard({ subject, selected, onOpen }: { subject: SubjectNode; selected: boolean; onOpen: () => void }) {
  const unlockCount = getUnlocks(subject.slug).length;

  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        'min-w-[260px] shrink-0 cursor-pointer rounded-[22px] border p-4 text-left transition',
        selected ? 'border-cyan-300/38 bg-cyan-300/10 shadow-[0_18px_40px_rgba(34,211,238,0.08)]' : 'border-white/10 bg-[#151515] hover:border-white/18 hover:bg-white/[0.05]',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-100/58">{YEAR_LABELS[subject.year as 1 | 2 | 3 | 4 | 5]}</p>
          <h3 className="mt-2 text-base font-black leading-5 text-white"><SubjectName subject={subject} /></h3>
        </div>
        <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white/6 text-cyan-100">
          <Target className="size-4.5" />
        </span>
      </div>
      <div className="relative z-20 mt-4 flex items-center justify-between gap-2 border-t border-white/8 pt-3">
        <span className="text-[11px] font-bold text-white/56">Abre {unlockCount} materia{unlockCount === 1 ? '' : 's'}</span>
        <span className="inline-flex items-center gap-1 text-[11px] font-black text-white">
          Ver foco
          <ChevronRight className="size-3.5" />
        </span>
      </div>
    </button>
  );
}

export function MapaMobilePlanList({
  availableSlugs,
  completed,
  filteredSubjects,
  selectedSubjectSlug,
  subjectStatuses,
  onOpenSubject,
  onToggleSubject,
}: {
  availableSlugs: Set<string>;
  completed: readonly string[];
  filteredSubjects: SubjectNode[];
  selectedSubjectSlug: string;
  subjectStatuses: Record<string, SubjectStatus>;
  onOpenSubject: (subject: SubjectNode) => void;
  onToggleSubject: (subject: SubjectNode) => void;
}) {
  return (
    <section className="flex flex-col gap-3 px-[18px]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/38">Explorá</p>
          <h2 className="mt-1 text-lg font-black text-white">Materias filtradas para tu momento</h2>
        </div>
        <span className="text-[11px] font-bold text-white/45">{filteredSubjects.length} resultado{filteredSubjects.length === 1 ? '' : 's'}</span>
      </div>

      {filteredSubjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#171717] px-4 py-5 text-sm text-white/42">
          No hay materias con esos filtros. Probá cambiar la búsqueda o el estado.
        </div>
      ) : (
        filteredSubjects.map((subject) => (
          <SubjectListCard
            key={subject.slug}
            subject={subject}
            selected={selectedSubjectSlug === subject.slug}
            status={subjectStatuses[subject.slug]}
            completed={completed}
            canOpen={canOpenSubjectPage(availableSlugs, subject.slug)}
            onSelect={() => onOpenSubject(subject)}
            onToggle={() => onToggleSubject(subject)}
          />
        ))
      )}
    </section>
  );
}

function SubjectListCard({
  subject,
  status,
  selected,
  completed,
  canOpen,
  onSelect,
  onToggle,
}: {
  subject: SubjectNode;
  status: SubjectStatus;
  selected: boolean;
  completed: readonly string[];
  canOpen: boolean;
  onSelect: () => void;
  onToggle: () => void;
}) {
  const missing = getMissingCorrelatives(subject, completed);

  return (
    <div
      className={cn(
        'relative w-full cursor-pointer rounded-[24px] border p-4 text-left transition',
        STATUS_CARD[status],
        selected ? 'border-cyan-300/34 ring-1 ring-cyan-300/26' : 'hover:border-white/18',
      )}
    >
      <button
        type="button"
        aria-label={`Ver detalles de ${subject.nombre}`}
        onClick={onSelect}
        className="absolute inset-0 z-10 cursor-pointer rounded-[24px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200/70"
      />
      <div className="relative z-20 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/38">
            {subject.codigo} · {YEAR_LABELS[subject.year as 1 | 2 | 3 | 4 | 5]}
          </p>
          <h3 className="mt-2 text-base font-black leading-5 text-white"><SubjectName subject={subject} /></h3>
          <p className="mt-2 text-[12px] leading-5 text-white/52">{STATUS_LABELS[status]}</p>
        </div>
        <MapaStatusBadge status={status} variant="mobile" className="shrink-0 tracking-[0.16em]" />
      </div>

      {missing.length > 0 ? (
        <p className="relative z-20 mt-3 line-clamp-2 text-[12px] leading-5 text-rose-100/72">
          Falta: {missing.map(getSubjectName).join(', ')}
        </p>
      ) : (
        <p className="relative z-20 mt-3 text-[12px] leading-5 text-white/46">
          {subject.correlativas.length === 0
            ? 'Sin requisitos previos.'
            : 'Ya reúne los requisitos principales para seguir.'}
        </p>
      )}

      <div className="relative z-20 mt-4 flex items-center justify-between gap-2 border-t border-white/8 pt-3">
        {canOpen ? (
          <Link
            href={buildSubjectHref({ yearSlug: yearSlugFromNumber(subject.year), subjectSlug: subject.slug })}
            onClick={(event) => event.stopPropagation()}
            className="-my-2 -ml-2 inline-flex min-h-11 cursor-pointer items-center gap-1 px-2 text-[11px] font-black text-white/44 transition-colors duration-150 ease-out hover:text-white"
          >
            Ver materia
            <ArrowRight className="size-3.5" />
          </Link>
        ) : (
          <span className="text-[11px] font-black text-white/28">Sin detalle público</span>
        )}

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggle();
          }}
          disabled={status === 'LOCKED'}
          className={cn(
            'relative inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border px-3 text-[11px] font-black uppercase tracking-[0.14em] transition-colors duration-150 ease-out after:absolute after:-inset-y-1 after:inset-x-0 after:content-[""] disabled:cursor-not-allowed disabled:opacity-40',
            status === 'COMPLETED' && 'border-emerald-300/20 bg-emerald-400/10 text-emerald-50 hover:bg-emerald-400/14',
            status === 'UNLOCKED' && 'border-amber-300/20 bg-amber-300/10 text-amber-50 hover:bg-amber-300/14',
            status === 'LOCKED' && 'border-white/10 bg-white/5 text-white/38',
          )}
        >
          {STATUS_ACTION_LABELS[status]}
        </button>
      </div>
    </div>
  );
}
