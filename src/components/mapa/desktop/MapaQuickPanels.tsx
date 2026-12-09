import { getUnlocks } from '@/lib/domain/mapa/subjectQueries';
import type { SubjectNode } from '@/lib/domain/mapa/types';
import type { MapaDerivedState } from '@/hooks/useMapaState';
import { MapaStatusBadge } from '../shared/MapaStatusBadge';
import { SubjectName } from '../SubjectName';
import type { DesktopMapaActions } from './types';

export function MapaQuickPanels({ actions, derived }: { actions: DesktopMapaActions; derived: MapaDerivedState }) {
  return (
    <div className="mt-5 grid gap-3 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <SuggestedSubjectsPanel
        subjects={derived.suggestedSubjects}
        onSelectSubject={actions.onSelectSubject}
      />
      <SelectedQuickReadPanel derived={derived} onSelectSubject={actions.onSelectSubject} />
    </div>
  );
}

function SuggestedSubjectsPanel({
  onSelectSubject,
  subjects,
}: {
  onSelectSubject: (slug: string) => void;
  subjects: SubjectNode[];
}) {
  return (
    <div className="rounded-md border border-white/8 bg-black/18 p-4">
      <PanelHeading count={subjects.length} eyebrow="Siguiente paso" title="Para cursar, con más impacto" />
      {subjects.length === 0 ? (
        <p className="rounded-md bg-white/5 p-3 text-xs leading-5 text-white/45">
          Con tu avance actual no hay materias para cursar.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {subjects.map((subject) => (
            <SuggestedSubjectButton
              key={subject.slug}
              subject={subject}
              onSelectSubject={onSelectSubject}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PanelHeading({ count, eyebrow, title }: { count?: number; eyebrow: string; title: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/35">{eyebrow}</p>
        <h2 className="mt-1 text-sm font-black text-white">{title}</h2>
      </div>
      {typeof count === 'number' ? (
        <span className="rounded-md border border-amber-300/20 bg-amber-400/8 px-2 py-1 text-[10px] font-black text-amber-100">
          {count}
        </span>
      ) : null}
    </div>
  );
}

function SuggestedSubjectButton({
  onSelectSubject,
  subject,
}: {
  onSelectSubject: (slug: string) => void;
  subject: SubjectNode;
}) {
  const unlockCount = getUnlocks(subject.slug).length;

  return (
    <button
      type="button"
      onClick={() => onSelectSubject(subject.slug)}
      className="cursor-pointer rounded-md border border-white/8 bg-white/5 px-3 py-2 text-left transition hover:border-amber-300/35 hover:bg-amber-400/8"
    >
      <span className="block truncate text-xs font-black text-white"><SubjectName subject={subject} /></span>
      <span className="mt-1 block text-[10px] font-bold uppercase tracking-wider text-amber-100/65">
        Año {subject.year} · habilita {unlockCount}
      </span>
    </button>
  );
}

function SelectedQuickReadPanel({
  derived,
  onSelectSubject,
}: {
  derived: MapaDerivedState;
  onSelectSubject: (slug: string) => void;
}) {
  return (
    <div className="rounded-md border border-white/8 bg-black/18 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/35">Lectura rápida</p>
          <h2 className="mt-1 text-sm font-black text-white"><SubjectName subject={derived.selectedSubject} /></h2>
        </div>
        <MapaStatusBadge status={derived.selectedStatus} variant="desktop" />
      </div>
      {derived.selectedMissingSubjects.length > 0 ? (
        <MissingSubjectsPreview subjects={derived.selectedMissingSubjects} />
      ) : (
        <DirectUnlocksPreview subjects={derived.selectedDirectUnlocks} onSelectSubject={onSelectSubject} />
      )}
    </div>
  );
}

function MissingSubjectsPreview({ subjects }: { subjects: SubjectNode[] }) {
  return (
    <div>
      <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-rose-100/55">
        Falta para cursar
      </p>
      <div className="flex flex-wrap gap-1.5">
        {subjects.map((subject) => (
          <span
            key={subject.slug}
            className="rounded-md border border-rose-300/20 bg-rose-400/10 px-2 py-1 text-[11px] font-semibold text-rose-100"
          >
            <SubjectName subject={subject} />
          </span>
        ))}
      </div>
    </div>
  );
}

function DirectUnlocksPreview({
  onSelectSubject,
  subjects,
}: {
  onSelectSubject: (slug: string) => void;
  subjects: SubjectNode[];
}) {
  if (subjects.length === 0) {
    return (
      <div>
        <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-100/55">
          Habilita directamente
        </p>
        <p className="rounded-md bg-white/5 px-3 py-2 text-xs text-white/45">
          No destraba materias directas.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-100/55">
        Habilita directamente
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {subjects.map((subject) => (
          <button
            key={subject.slug}
            type="button"
            onClick={() => onSelectSubject(subject.slug)}
            className="cursor-pointer rounded-md border border-cyan-300/14 bg-cyan-400/8 px-3 py-2 text-left text-xs font-bold text-cyan-50 transition hover:border-cyan-300/30 hover:bg-cyan-400/12"
          >
            <SubjectName subject={subject} />
          </button>
        ))}
      </div>
    </div>
  );
}
