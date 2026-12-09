import { Check, RefreshCw, Sparkles } from 'lucide-react';
import {
  EMPTY_STRING_ARRAY,
  YEAR_ACTION_LABELS,
  YEAR_LABELS as YEAR_NAMES,
  type MapaYear,
} from '@/lib/domain/mapa/mapaConstants';
import { getSubjectName } from '@/lib/domain/mapa/subjectQueries';
import type { SubjectNode, SubjectStatus } from '@/lib/domain/mapa/types';
import type { MapaDerivedState } from '@/hooks/useMapaState';
import { cn } from '@/lib/utils';
import { MapaRelationChips } from '../shared/MapaRelationChips';
import { MapaStatusBadge } from '../shared/MapaStatusBadge';
import { MapaSubjectFacts } from '../shared/MapaSubjectFacts';
import type { DesktopMapaActions } from './types';

export function SubjectDetailPanel({
  actions,
  completed,
  derived,
}: {
  actions: DesktopMapaActions;
  completed: string[];
  derived: MapaDerivedState;
}) {
  return (
    <aside className="flex h-[520px] flex-col overflow-hidden border-t border-white/8 bg-black/18 p-5 lg:border-l lg:border-t-0">
      <SubjectDetailHeader actions={actions} completed={completed} derived={derived} />
      <SuggestedYearCallout suggestedYearToComplete={derived.suggestedYearToComplete} />
      <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
        <SubjectOptative subject={derived.selectedSubject} />
        <SubjectFactGrid subject={derived.selectedSubject} />
        <SubjectRelations derived={derived} />
      </div>
    </aside>
  );
}

function SubjectDetailHeader({
  actions,
  completed,
  derived,
}: {
  actions: DesktopMapaActions;
  completed: string[];
  derived: MapaDerivedState;
}) {
  return (
    <div className="space-y-4 border-b border-white/8 pb-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/35">
            Materia seleccionada
          </p>
          <h2 className="mt-2 text-lg font-black leading-tight text-white">{derived.selectedSubject.nombre}</h2>
        </div>
        <MapaStatusBadge status={derived.selectedStatus} variant="desktop" />
      </div>
      <SubjectDetailActions actions={actions} completed={completed} derived={derived} />
    </div>
  );
}

function SubjectDetailActions({
  actions,
  completed,
  derived,
}: {
  actions: DesktopMapaActions;
  completed: string[];
  derived: MapaDerivedState;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <ToggleSubjectButton
        status={derived.selectedStatus}
        subject={derived.selectedSubject}
        onToggleSubject={actions.onToggleSubject}
      />
      <AutocompleteYearButton
        suggestedYearToComplete={derived.suggestedYearToComplete}
        onAutocompleteYear={actions.autocompleteYear}
      />
      <button
        type="button"
        onClick={actions.onAskReset}
        disabled={completed.length === 0}
        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-red-300/20 bg-red-400/8 px-3 py-2 text-xs font-bold text-red-100 transition hover:bg-red-400/14 disabled:cursor-not-allowed disabled:opacity-35"
      >
        <RefreshCw className="size-3.5" />
        Reiniciar
      </button>
    </div>
  );
}

function ToggleSubjectButton({
  onToggleSubject,
  status,
  subject,
}: {
  onToggleSubject: (subject: SubjectNode) => void;
  status: SubjectStatus;
  subject: SubjectNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggleSubject(subject)}
      disabled={status === 'LOCKED'}
      className={cn(
        'inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-35',
        status === 'COMPLETED' &&
          'border-emerald-300/25 bg-emerald-400/10 text-emerald-100 hover:bg-emerald-400/16',
        status === 'UNLOCKED' &&
          'border-amber-300/25 bg-amber-400/10 text-amber-100 hover:bg-amber-400/16',
        status === 'LOCKED' && 'border-white/10 bg-white/5 text-white/45',
      )}
    >
      {status === 'COMPLETED' ? <RefreshCw className="size-3.5" /> : <Check className="size-3.5" />}
      {status === 'COMPLETED' && 'Quitar marca'}
      {status === 'UNLOCKED' && 'Marcar avance'}
      {status === 'LOCKED' && 'En espera'}
    </button>
  );
}

function AutocompleteYearButton({
  onAutocompleteYear,
  suggestedYearToComplete,
}: {
  onAutocompleteYear: (year: number) => void;
  suggestedYearToComplete: MapaYear | null;
}) {
  if (!suggestedYearToComplete) return null;

  return (
    <button
      type="button"
      onClick={() => onAutocompleteYear(suggestedYearToComplete)}
      className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-emerald-300/20 bg-emerald-400/8 px-3 py-2 text-xs font-bold text-emerald-100 transition hover:bg-emerald-400/14"
    >
      <Sparkles className="size-3.5" />
      Marcar {YEAR_ACTION_LABELS[suggestedYearToComplete]}
    </button>
  );
}

function SuggestedYearCallout({ suggestedYearToComplete }: { suggestedYearToComplete: MapaYear | null }) {
  if (!suggestedYearToComplete) return null;

  return (
    <div className="mt-4 rounded-md border border-emerald-300/14 bg-emerald-400/6 px-3 py-2">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-100/60">
        Sugerencia
      </p>
      <p className="mt-1 text-xs leading-5 text-emerald-50/90">
        Ya dejaste listo {YEAR_NAMES[(suggestedYearToComplete - 1) as MapaYear].toLowerCase()}. Si querés avanzar más rápido,
        podés marcar {YEAR_NAMES[suggestedYearToComplete].toLowerCase()} completo.
      </p>
    </div>
  );
}

function SubjectOptative({ subject }: { subject: SubjectNode }) {
  if (!subject.optativaActual) return null;

  return (
    <div className="rounded-md border border-cyan-300/18 bg-cyan-400/8 p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-cyan-100/60">Optativa 2025</p>
      <p className="mt-1 text-sm font-semibold leading-5 text-cyan-50">{subject.optativaActual}</p>
    </div>
  );
}

function SubjectFactGrid({ subject }: { subject: SubjectNode }) {
  return (
    <MapaSubjectFacts
      variant="desktop"
      facts={[
        { label: 'Código', value: subject.codigo },
        { label: 'Horas', value: subject.horas },
        { label: 'Año', value: subject.year },
      ]}
    />
  );
}

function SubjectRelations({ derived }: { derived: MapaDerivedState }) {
  const toItems = (slugs: readonly string[], missing: readonly string[] = EMPTY_STRING_ARRAY) =>
    slugs.map((slug) => ({
      slug,
      label: getSubjectName(slug),
      tone: missing.includes(slug) ? ('rose' as const) : undefined,
    }));

  return (
    <div className="space-y-3">
      <MapaRelationChips
        variant="desktop"
        title="Para cursar"
        items={toItems(derived.selectedSubject.correlativas, derived.selectedMissing)}
        empty="Sin requisitos previos."
      />
      <MapaRelationChips
        variant="desktop"
        title="Para rendir"
        items={toItems(derived.selectedSubject.paraRendir ?? [])}
        empty="Sin requisitos extra cargados."
      />
      <MapaRelationChips
        variant="desktop"
        title="Habilita"
        items={derived.selectedUnlocks.map((subject) => ({
          slug: subject.slug,
          label: getSubjectName(subject.slug),
        }))}
        empty="No destraba materias directas."
      />
    </div>
  );
}
