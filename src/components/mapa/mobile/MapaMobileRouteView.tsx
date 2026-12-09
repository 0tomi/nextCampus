import { MOBILE_STATUS_CARD as STATUS_CARD, YEAR_LABELS, YEAR_SHORT_LABELS } from '@/lib/domain/mapa/mapaConstants';
import { getSubjectName, type YearSummary } from '@/lib/domain/mapa/subjectQueries';
import type { SubjectNode, SubjectStatus } from '@/lib/domain/mapa/types';
import { cn } from '@/lib/utils';
import { MapaStatusBadge } from '../shared/MapaStatusBadge';
import { SubjectName } from '../SubjectName';
import { MetricCard } from './MapaMetricCard';

export function MapaMobileRouteView({
  completed,
  selectedSubject,
  selectedSubjectSlug,
  selectedStatus,
  selectedUnlocks,
  subjectStatuses,
  yearSummaries,
  onOpenSubject,
}: {
  completed: readonly string[];
  selectedSubject: SubjectNode;
  selectedSubjectSlug: string;
  selectedStatus: SubjectStatus;
  selectedUnlocks: SubjectNode[];
  subjectStatuses: Record<string, SubjectStatus>;
  yearSummaries: YearSummary[];
  onOpenSubject: (subject: SubjectNode) => void;
}) {
  return (
    <section className="flex flex-col gap-4 px-[18px]">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/38">Ruta visual</p>
        <h2 className="mt-1 text-lg font-black text-white">Leé tu carrera como un recorrido</h2>
      </div>

      <FocusedRouteCard
        completed={completed}
        selectedSubject={selectedSubject}
        selectedStatus={selectedStatus}
        selectedUnlocks={selectedUnlocks}
        subjectStatuses={subjectStatuses}
      />
      <YearSummaryList
        selectedSubjectSlug={selectedSubjectSlug}
        subjectStatuses={subjectStatuses}
        yearSummaries={yearSummaries}
        onOpenSubject={onOpenSubject}
      />
    </section>
  );
}

function FocusedRouteCard({
  completed,
  selectedSubject,
  selectedStatus,
  selectedUnlocks,
  subjectStatuses,
}: {
  completed: readonly string[];
  selectedSubject: SubjectNode;
  selectedStatus: SubjectStatus;
  selectedUnlocks: SubjectNode[];
  subjectStatuses: Record<string, SubjectStatus>;
}) {
  return (
    <div className="rounded-[24px] border border-cyan-300/14 bg-[#121417] p-4 shadow-[0_22px_60px_rgba(0,0,0,0.24)]">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-100/58">Materia enfocada</p>
      <div className="mt-3 space-y-4">
        <RutaLane
          title="Antes"
          empty="No necesita materias previas."
          tone="rose"
          items={selectedSubject.correlativas.map((slug) => ({
            slug,
            label: getSubjectName(slug),
            done: completed.includes(slug),
          }))}
        />
        <div className="relative rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
          <div className="absolute -left-1.5 top-1/2 size-3 -translate-y-1/2 rounded-full bg-cyan-200 shadow-[0_0_18px_rgba(103,232,249,0.45)]" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/40">{selectedSubject.codigo} · {YEAR_LABELS[selectedSubject.year as 1 | 2 | 3 | 4 | 5]}</p>
              <h3 className="mt-2 text-lg font-black leading-6 text-white"><SubjectName subject={selectedSubject} /></h3>
            </div>
            <MapaStatusBadge status={selectedStatus} variant="mobile" />
          </div>
        </div>
        <RutaLane
          title="Después"
          empty="Por ahora no abre materias directas."
          tone="cyan"
          items={selectedUnlocks.map((subject) => ({
            slug: subject.slug,
            label: subject.nombre,
            done: subjectStatuses[subject.slug] === 'COMPLETED',
          }))}
        />
      </div>
    </div>
  );
}

function YearSummaryList({
  selectedSubjectSlug,
  subjectStatuses,
  yearSummaries,
  onOpenSubject,
}: {
  selectedSubjectSlug: string;
  subjectStatuses: Record<string, SubjectStatus>;
  yearSummaries: YearSummary[];
  onOpenSubject: (subject: SubjectNode) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      {yearSummaries.map((summary) => (
        <div key={summary.year} className="rounded-[24px] border border-white/10 bg-[#151515] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/38">{YEAR_SHORT_LABELS[summary.year]}</p>
              <h3 className="mt-1 text-lg font-black text-white">{summary.title}</h3>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white/55">
              {summary.done}/{summary.total}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <MetricCard label="Hechas" value={summary.done} tone="emerald" compact />
            <MetricCard label="Listas" value={summary.ready} tone="amber" compact />
            <MetricCard label="Total" value={summary.total} tone="slate" compact />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {summary.subjects.map((subject) => {
              const status = subjectStatuses[subject.slug];

              return (
                <button
                  key={subject.slug}
                  type="button"
                  onClick={() => onOpenSubject(subject)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3 py-2 text-left text-[11px] font-bold leading-4 transition',
                    STATUS_CARD[status],
                    selectedSubjectSlug === subject.slug && 'border-cyan-300/36 ring-1 ring-cyan-300/30',
                  )}
                >
                  <SubjectName subject={subject} />
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function RutaLane({
  title,
  items,
  empty,
  tone,
}: {
  title: string;
  items: Array<{ slug: string; label: string; done: boolean }>;
  empty: string;
  tone: 'rose' | 'cyan';
}) {
  const toneClassName =
    tone === 'rose'
      ? 'border-rose-300/16 bg-rose-400/8 text-rose-50'
      : 'border-cyan-300/16 bg-cyan-400/8 text-cyan-50';

  return (
    <div className="relative pl-5">
      <div className="absolute left-[6px] top-0 bottom-0 w-px bg-gradient-to-b from-white/26 via-white/10 to-transparent" />
      <div className="absolute left-0 top-2 size-3 rounded-full bg-white/80 shadow-[0_0_16px_rgba(255,255,255,0.18)]" />
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">{title}</p>
      {items.length === 0 ? (
        <p className="mt-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm text-white/42">
          {empty}
        </p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          {items.map((item) => (
            <span
              key={item.slug}
              className={cn('rounded-full border px-3 py-2 text-[11px] font-bold leading-4', toneClassName, item.done && 'border-emerald-300/20 bg-emerald-400/10 text-emerald-50')}
            >
              {item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
