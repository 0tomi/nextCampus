import Link from 'next/link';
import { ArrowRight, BookOpen, Check, CheckCircle2, Lock, RefreshCw, Unlock } from 'lucide-react';
import { DESKTOP_STATUS_LABELS as STATUS_LABELS, MAPA_YEARS, YEAR_LABELS as YEAR_NAMES, type MapaYear } from '@/lib/domain/mapa/mapaConstants';
import { canOpenSubjectPage, getMissingCorrelatives, getSubjectName } from '@/lib/domain/mapa/subjectQueries';
import type { SubjectNode, SubjectStatus } from '@/lib/domain/mapa/types';
import type { MapaDerivedState } from '@/hooks/useMapaState';
import { cn } from '@/lib/utils';
import { yearSlugFromNumber } from '@/lib/slug';
import { buildSubjectHref } from '@/lib/routes';
import { SubjectName } from '../SubjectName';
import type { DesktopMapaActions } from './types';

export function MapaYearGrid({
  actions,
  completed,
  derived,
  selectedSubjectSlug,
  subjectStatuses,
}: {
  actions: DesktopMapaActions;
  completed: string[];
  derived: MapaDerivedState;
  selectedSubjectSlug: string;
  subjectStatuses: Record<string, SubjectStatus>;
}) {
  return (
    <section className="grid gap-4 xl:grid-cols-5">
      {MAPA_YEARS.map((year) => (
        <MapaYearColumn
          key={year}
          actions={actions}
          availableSlugs={derived.availableSlugs}
          completed={completed}
          selectedSubject={derived.selectedSubject}
          selectedSubjectSlug={selectedSubjectSlug}
          selectedUnlocks={derived.selectedUnlocks}
          subjectStatuses={subjectStatuses}
          subjects={derived.subjectsByYear[year]}
          year={year}
        />
      ))}
    </section>
  );
}

function MapaYearColumn({
  actions,
  availableSlugs,
  completed,
  selectedSubject,
  selectedSubjectSlug,
  selectedUnlocks,
  subjectStatuses,
  subjects,
  year,
}: {
  actions: DesktopMapaActions;
  availableSlugs: Set<string>;
  completed: string[];
  selectedSubject: SubjectNode;
  selectedSubjectSlug: string;
  selectedUnlocks: SubjectNode[];
  subjectStatuses: Record<string, SubjectStatus>;
  subjects: SubjectNode[];
  year: MapaYear;
}) {
  return (
    <div className="rounded-md border border-white/8 bg-surface-2/50 p-3">
      <MapaYearHeader subjectsCount={subjects.length} year={year} />
      <div className="space-y-2">
        {subjects.length === 0 ? (
          <p className="py-6 text-center text-xs text-white/30">Sin resultados.</p>
        ) : (
          subjects.map((subject) => (
            <MapaSubjectCard
              key={subject.slug}
              availableSlugs={availableSlugs}
              completed={completed}
              isSelected={selectedSubjectSlug === subject.slug}
              isUnlock={selectedUnlocks.some((unlock) => unlock.slug === subject.slug)}
              selectedSubject={selectedSubject}
              status={subjectStatuses[subject.slug]}
              subject={subject}
              onSelectSubject={actions.onSelectSubject}
              onToggleSubject={actions.onToggleSubject}
            />
          ))
        )}
      </div>
    </div>
  );
}

function MapaYearHeader({ subjectsCount, year }: { subjectsCount: number; year: MapaYear }) {
  return (
    <div className="mb-3 flex items-center justify-between border-b border-white/8 pb-3">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/35">Año {year}</p>
        <h3 className="text-sm font-black text-white">{YEAR_NAMES[year]}</h3>
      </div>
      <span className="rounded-md bg-white/6 px-2 py-1 text-[10px] font-black text-white/55">
        {subjectsCount}
      </span>
    </div>
  );
}

function MapaSubjectCard({
  availableSlugs,
  completed,
  isSelected,
  isUnlock,
  onSelectSubject,
  onToggleSubject,
  selectedSubject,
  status,
  subject,
}: {
  availableSlugs: Set<string>;
  completed: string[];
  isSelected: boolean;
  isUnlock: boolean;
  onSelectSubject: (slug: string) => void;
  onToggleSubject: (subject: SubjectNode) => void;
  selectedSubject: SubjectNode;
  status: SubjectStatus;
  subject: SubjectNode;
}) {
  const isCompleted = status === 'COMPLETED';
  const isRequirement = !isCompleted && selectedSubject.correlativas.includes(subject.slug);
  const missing = getMissingCorrelatives(subject, completed);
  const hasPage = canOpenSubjectPage(availableSlugs, subject.slug);

  return (
    <div
      className={cn(
        'group relative flex min-h-[132px] w-full cursor-pointer flex-col justify-between rounded-md border p-3 text-left transition duration-200',
        isCompleted && 'border-emerald-300/35 bg-emerald-400/10 shadow-[0_0_18px_rgba(52,211,153,0.06)]',
        status === 'UNLOCKED' && 'border-white/10 bg-surface-1 hover:border-amber-300/45 hover:bg-white/6',
        status === 'LOCKED' && 'cursor-not-allowed border-white/6 bg-black/15 opacity-55',
        isSelected && 'ring-2 ring-amber-300/40',
        isRequirement && 'border-rose-300/45 bg-rose-400/8',
        isUnlock && 'border-cyan-300/45 bg-cyan-400/8',
      )}
    >
      <button
        type="button"
        aria-label={`Ver detalles de ${subject.nombre}`}
        onClick={() => onSelectSubject(subject.slug)}
        className="absolute inset-0 z-10 cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200/70"
      />
      <SubjectCardHeader status={status} subject={subject} />
      <SubjectCardFooter
        hasPage={hasPage}
        isCompleted={isCompleted}
        missing={missing}
        onToggleSubject={onToggleSubject}
        status={status}
        subject={subject}
      />
    </div>
  );
}

function SubjectCardHeader({ status, subject }: { status: SubjectStatus; subject: SubjectNode }) {
  return (
    <div className="relative z-20 space-y-2 pr-5">
      <div className="absolute right-3 top-3">
        {status === 'COMPLETED' ? <CheckCircle2 className="size-4 text-emerald-200" /> : null}
        {status === 'UNLOCKED' ? <Unlock className="size-4 text-amber-200/70" /> : null}
        {status === 'LOCKED' ? <Lock className="size-4 text-white/30" /> : null}
      </div>
      <p className="text-[10px] font-black uppercase tracking-widest text-white/35">
        {subject.codigo} · {subject.periodo}
      </p>
      <h4 className="text-sm font-black leading-snug text-white"><SubjectName subject={subject} /></h4>
      {subject.optativaActual ? (
        <p className="line-clamp-2 text-[11px] font-semibold leading-4 text-cyan-100/70">
          {subject.optativaActual}
        </p>
      ) : null}
    </div>
  );
}

function SubjectCardFooter({
  hasPage,
  isCompleted,
  missing,
  onToggleSubject,
  status,
  subject,
}: {
  hasPage: boolean;
  isCompleted: boolean;
  missing: string[];
  onToggleSubject: (subject: SubjectNode) => void;
  status: SubjectStatus;
  subject: SubjectNode;
}) {
  return (
    <div className="relative z-20 mt-3 space-y-2 border-t border-white/8 pt-2">
      <SubjectCardStatusRow status={status} subject={subject} />
      <SubjectMissingLine missing={missing} />
      {status !== 'LOCKED' ? (
        <SubjectCardActions
          hasPage={hasPage}
          isCompleted={isCompleted}
          onToggleSubject={onToggleSubject}
          subject={subject}
        />
      ) : (
        <LockedSubjectButton />
      )}
    </div>
  );
}

function SubjectCardStatusRow({ status, subject }: { status: SubjectStatus; subject: SubjectNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span
        className={cn(
          'text-[10px] font-black uppercase tracking-widest',
          status === 'COMPLETED' && 'text-emerald-200',
          status === 'UNLOCKED' && 'text-amber-200',
          status === 'LOCKED' && 'text-white/35',
        )}
      >
        {STATUS_LABELS[status]}
      </span>
      <span className="text-[10px] font-semibold text-white/35">
        {subject.correlativas.length === 0
          ? 'Sin correlativas'
          : `${subject.correlativas.length} requisito${subject.correlativas.length > 1 ? 's' : ''}`}
      </span>
    </div>
  );
}

function SubjectMissingLine({ missing }: { missing: string[] }) {
  if (missing.length === 0) return null;

  return (
    <p className="truncate text-[10px] font-semibold text-rose-100/70">
      Falta: {missing.map(getSubjectName).join(', ')}
    </p>
  );
}

function SubjectCardActions({
  hasPage,
  isCompleted,
  onToggleSubject,
  subject,
}: {
  hasPage: boolean;
  isCompleted: boolean;
  onToggleSubject: (subject: SubjectNode) => void;
  subject: SubjectNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <SubjectPageLink hasPage={hasPage} subject={subject} />
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggleSubject(subject);
        }}
        className={cn(
          'inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-black uppercase tracking-wider transition',
          isCompleted
            ? 'border-emerald-300/25 bg-emerald-400/10 text-emerald-100 hover:bg-emerald-400/16'
            : 'border-amber-300/25 bg-amber-400/10 text-amber-100 hover:bg-amber-400/16',
        )}
      >
        {isCompleted ? <RefreshCw className="size-3" /> : <Check className="size-3" />}
        {isCompleted ? 'Quitar' : 'Marcar'}
      </button>
    </div>
  );
}

function SubjectPageLink({ hasPage, subject }: { hasPage: boolean; subject: SubjectNode }) {
  if (!hasPage) return <span className="text-[10px] font-bold text-white/28">Ver detalle</span>;

  return (
    <Link
      href={buildSubjectHref({
        yearSlug: yearSlugFromNumber(subject.year),
        subjectSlug: subject.slug,
      })}
      onClick={(event) => event.stopPropagation()}
      className="inline-flex w-fit cursor-pointer items-center gap-1 text-[10px] font-bold text-white/40 transition hover:text-white"
    >
      <BookOpen className="size-3" />
      Abrir materia
      <ArrowRight className="size-3" />
    </Link>
  );
}

function LockedSubjectButton() {
  return (
    <button
      type="button"
      disabled
      className="inline-flex cursor-not-allowed items-center gap-1 rounded-md border border-white/8 bg-white/5 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-white/28"
    >
      <Lock className="size-3" />
      {STATUS_LABELS.LOCKED}
    </button>
  );
}
