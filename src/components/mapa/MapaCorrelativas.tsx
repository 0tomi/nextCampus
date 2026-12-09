'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { EMPTY_STRING_ARRAY } from '@/lib/domain/mapa/mapaConstants';
import { useMapaState } from '@/hooks/useMapaState';
import { MapaResetDialog } from './MapaResetDialog';
import { MapaSubjectNamesProvider } from './SubjectName';
import type { DesktopMapaActions } from './desktop/types';
import { MapaOverviewSection } from './desktop/MapaOverview';
import { MapaYearGrid } from './desktop/MapaYearGrid';

type MapaCorrelativasProps = {
  availableSubjectSlugs?: string[];
};

export function MapaCorrelativas({
  subjectNames,
  ...props
}: MapaCorrelativasProps & { subjectNames?: Readonly<Record<string, string>> }) {
  return (
    <MapaSubjectNamesProvider names={subjectNames}>
      <MapaCorrelativasView {...props} />
    </MapaSubjectNamesProvider>
  );
}

function MapaCorrelativasView({
  availableSubjectSlugs = EMPTY_STRING_ARRAY,
}: MapaCorrelativasProps) {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const {
    actions: sharedActions,
    derived,
    filters: { searchTerm, statusFilter },
    progress,
    selection,
  } = useMapaState({
    availableSubjectSlugs,
    suggestedSubjectsLimit: 4,
  });

  const actions: DesktopMapaActions = {
    ...sharedActions,
    onAskReset: () => setConfirmResetOpen(true),
  };

  const confirmReset = () => {
    setConfirmResetOpen(false);
    progress.reset();
    selection.resetSelection();
  };

  if (!progress.isHydrated) return <MapaLoadingState />;

  return (
    <div className="space-y-6">
      <MapaOverviewSection
        actions={actions}
        derived={derived}
        progress={progress}
        searchTerm={searchTerm}
        statusFilter={statusFilter}
      />
      <MapaYearGrid
        actions={actions}
        completed={progress.completed}
        derived={derived}
        selectedSubjectSlug={selection.selectedSlug}
        subjectStatuses={progress.subjectStatuses}
      />
      <MapaResetDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={confirmReset}
      />
    </div>
  );
}

function MapaLoadingState() {
  return (
    <div className="flex h-96 items-center justify-center">
      <div className="space-y-4 text-center">
        <RefreshCw className="mx-auto size-8 animate-spin text-amber-500" />
        <p className="text-sm font-semibold tracking-wider text-white/40">Cargando mapa curricular…</p>
      </div>
    </div>
  );
}
