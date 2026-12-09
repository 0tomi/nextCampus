import Link from 'next/link';
import { BookOpen, Check, Lock, RefreshCw } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { STATUS_ACTION_LABELS, YEAR_LABELS } from '@/lib/domain/mapa/mapaConstants';
import { getSubjectName } from '@/lib/domain/mapa/subjectQueries';
import type { SubjectNode, SubjectStatus } from '@/lib/domain/mapa/types';
import { yearSlugFromNumber } from '@/lib/slug';
import { buildSubjectHref } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { MapaRelationChips } from '../shared/MapaRelationChips';
import { MapaStatusBadge } from '../shared/MapaStatusBadge';
import { MapaSubjectFacts } from '../shared/MapaSubjectFacts';
import { resolveSubjectName, useMapaSubjectNames } from '../SubjectName';

export function SubjectDetailModal({
  subject,
  status,
  missing,
  unlocks,
  canOpen,
  onClose,
  onToggle,
}: {
  subject: SubjectNode | null;
  status: SubjectStatus | null;
  missing: string[];
  unlocks: SubjectNode[];
  canOpen: boolean;
  onClose: () => void;
  onToggle: (subject: SubjectNode) => void;
}) {
  const subjectNames = useMapaSubjectNames();
  if (!subject || !status) return null;

  const guidance = getSubjectGuidance(subject, status, missing, unlocks);

  return (
    <Modal
      open={Boolean(subject)}
      onClose={onClose}
      title={resolveSubjectName(subject, subjectNames)}
      className="mx-3 flex h-[min(74vh,34rem)] max-w-none flex-col overflow-hidden rounded-[28px] border-white/10 bg-[#111111]"
      contentClassName="min-h-0 flex-1 overflow-hidden p-0"
    >
      <div className="flex h-full min-h-0 flex-col">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/38">
              {subject.codigo} · {YEAR_LABELS[subject.year as 1 | 2 | 3 | 4 | 5]}
            </p>
            <p className="mt-2 text-sm leading-6 text-white/62">
              {guidance.summary}
            </p>
          </div>

          <MapaStatusBadge status={status} variant="mobile" className="shrink-0" />
        </div>

        <MapaSubjectFacts
          variant="mobile"
          facts={[
            { label: 'Código', value: subject.codigo },
            { label: 'Horas', value: subject.horas },
            { label: 'Cursado', value: subject.periodo === 'Anual' ? 'Anual' : 'Cuatri' },
          ]}
        />

        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/38">
            Qué te conviene hacer
          </p>
          <p className="mt-2 text-sm font-bold leading-6 text-white">
            {guidance.title}
          </p>
          <p className="mt-2 text-sm leading-6 text-white/58">
            {guidance.detail}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onToggle(subject)}
            disabled={status === 'LOCKED'}
            className={cn(
              'flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border text-sm font-black transition disabled:cursor-not-allowed disabled:opacity-40',
              status === 'COMPLETED' && 'border-emerald-300/20 bg-emerald-400/10 text-emerald-50 hover:bg-emerald-400/14',
              status === 'UNLOCKED' && 'border-amber-300/20 bg-amber-300/10 text-amber-50 hover:bg-amber-300/14',
              status === 'LOCKED' && 'border-white/10 bg-white/5 text-white/38',
            )}
          >
            {status === 'COMPLETED' ? <RefreshCw className="size-4" /> : status === 'LOCKED' ? <Lock className="size-4" /> : <Check className="size-4" />}
            {STATUS_ACTION_LABELS[status]}
          </button>

          {canOpen ? (
            <Link
              href={buildSubjectHref({ yearSlug: yearSlugFromNumber(subject.year), subjectSlug: subject.slug })}
              onClick={onClose}
              className="flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm font-black text-white/74 transition hover:bg-white/8 hover:text-white"
            >
              <BookOpen className="size-4" />
              Abrir
            </Link>
          ) : null}
        </div>

        <div className="space-y-3">
          <MapaRelationChips
            variant="mobile"
            title="Te falta para cursarla"
            empty="Ya cumple todo lo necesario."
            tone="rose"
            items={missing.map((slug) => ({ slug, label: getSubjectName(slug) }))}
          />
          <MapaRelationChips
            variant="mobile"
            title="Te abre después"
            empty="No destraba materias directas."
            tone="cyan"
            items={unlocks.map((item) => ({ slug: item.slug, label: item.nombre }))}
          />
        </div>
        </div>
      </div>
    </Modal>
  );
}

function getSubjectGuidance(
  subject: SubjectNode,
  status: SubjectStatus,
  missing: string[],
  unlocks: SubjectNode[],
) {
  if (status === 'COMPLETED') {
    return {
      summary: 'Esta materia ya cuenta como resuelta dentro del recorrido que marcaste.',
      title: 'Ya la tenés cubierta',
      detail:
        unlocks.length > 0
          ? `Te sirve para acercarte a ${unlocks
              .slice(0, 2)
              .map((item) => item.nombre)
              .join(' y ')}${unlocks.length > 2 ? ' y más' : ''}.`
          : 'No destraba materias directas, pero sigue sumando al avance general de tu carrera.',
    };
  }

  if (status === 'UNLOCKED') {
    return {
      summary: 'Con lo que ya marcaste, esta materia está lista para ser tu próximo movimiento.',
      title: 'Podés seguir con esta materia',
      detail:
        unlocks.length > 0
          ? `Si avanzás con ${subject.nombre}, después vas a abrir ${unlocks.length} materia${unlocks.length === 1 ? '' : 's'} directa${unlocks.length === 1 ? '' : 's'}.`
          : 'No abre materias directas inmediatas, pero te deja mejor posicionado para etapas siguientes.',
    };
  }

  return {
    summary: 'Todavía no aparece disponible con el progreso que tenés marcado hasta ahora.',
    title: 'Primero conviene completar requisitos',
    detail:
      missing.length > 0
        ? `Antes de llegar a ${subject.nombre}, te conviene enfocarte en ${missing
            .slice(0, 3)
            .map(getSubjectName)
            .join(', ')}${missing.length > 3 ? ' y otras más' : ''}.`
        : 'Aún no está lista dentro de tu recorrido actual.',
  };
}
