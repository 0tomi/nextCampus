'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AppShell, type CareerDrawerYear } from '@/components/shell/AppShell';
import type { UserPreferences } from '@/lib/preferences';
import { EMPTY_STRING_ARRAY } from '@/lib/domain/mapa/mapaConstants';
import { canOpenSubjectPage } from '@/lib/domain/mapa/subjectQueries';
import type { SubjectNode } from '@/lib/domain/mapa/types';
import { useMapaState } from '@/hooks/useMapaState';
import { getSubjectDetails } from '@/hooks/useSubjectSelection';
import { MapaResetDialog } from './MapaResetDialog';
import { MapaSubjectNamesProvider } from './SubjectName';
import { MapaMobileHero, MapaModeTabs, type MobileMapaMode } from './mobile/MapaMobileHero';
import { MapaSearchFilters } from './mobile/MapaSearchFilters';
import { RecommendedSubjects, MapaMobilePlanList } from './mobile/MapaMobilePlanList';
import { MapaMobileRouteView } from './mobile/MapaMobileRouteView';
import { MapaQuickActions } from './mobile/MapaQuickActions';
import { SubjectDetailModal } from './mobile/SubjectDetailModal';

type MapaCorrelativasMobileProps = {
  careerName: string;
  drawerYears: CareerDrawerYear[];
  initialPrefs?: UserPreferences | null;
  availableSubjectSlugs?: string[];
  initialMode?: MobileMapaMode;
};

export function MapaCorrelativasMobile({
  subjectNames,
  ...props
}: MapaCorrelativasMobileProps & { subjectNames?: Readonly<Record<string, string>> }) {
  return (
    <MapaSubjectNamesProvider names={subjectNames}>
      <MapaCorrelativasMobileView {...props} />
    </MapaSubjectNamesProvider>
  );
}

function MapaCorrelativasMobileView({
  careerName,
  drawerYears,
  initialPrefs = null,
  availableSubjectSlugs = EMPTY_STRING_ARRAY,
  initialMode = 'plan',
}: MapaCorrelativasMobileProps) {
  const [mode, setMode] = useState<MobileMapaMode>(initialMode);
  const [detailSubjectSlug, setDetailSubjectSlug] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const {
    actions,
    derived,
    filters: { searchTerm, statusFilter, yearFilter },
    progress,
    selection,
  } = useMapaState({
    availableSubjectSlugs,
    suggestedSubjectsLimit: 5,
  });
  const {
    completed,
    completedCount,
    isHydrated,
    lockedCount,
    progressPercentage,
    subjectStatuses,
    reset,
    unlockedCount,
  } = progress;

  const selectedSubjectSlug = selection.selectedSlug;
  const selectedSubject = derived.selectedSubject;
  const selectedStatus = derived.selectedStatus;
  const selectedUnlocks = derived.selectedUnlocks;
  const detail = getSubjectDetails(detailSubjectSlug, subjectStatuses, completed);

  const openSubjectDetail = (subject: SubjectNode) => {
    actions.onSelectSubject(subject.slug);
    setDetailSubjectSlug(subject.slug);
  };

  const handleConfirmReset = () => {
    setConfirmResetOpen(false);
    reset();
    selection.resetSelection();
  };

  const handleAutocompleteYear = (year: 2 | 3 | 4 | 5) => {
    actions.autocompleteYear(year);
  };

  if (!isHydrated) {
    return (
      <AppShell
        navigation={{
          title: 'Correlativas',
          subtitle: careerName,
          onBack: '/',
          drawerYears,
          careerName,
          initialPrefs,
        }}
      >
        <div className="flex min-h-[70vh] items-center justify-center px-[18px]">
          <div className="space-y-3 text-center">
            <RefreshCw className="mx-auto size-8 animate-spin text-amber-300" />
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white/42">
              Preparando tu recorrido
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      mainClassName="pb-24 pt-[calc(3.5rem+var(--spacing-safe-top))]"
      navigation={{
        title: 'Correlativas',
        subtitle: careerName,
        onBack: '/',
        drawerYears,
        careerName,
        initialPrefs,
      }}
    >
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.16),transparent_54%),radial-gradient(circle_at_85%_8%,rgba(251,191,36,0.18),transparent_34%)]" />

        <div className="relative flex flex-col gap-6">
          <MapaMobileHero
            completedCount={completedCount}
            lockedCount={lockedCount}
            progressPercentage={progressPercentage}
            unlockedCount={unlockedCount}
          />
          <MapaModeTabs mode={mode} onChange={setMode} />
          <MapaSearchFilters
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            yearFilter={yearFilter}
            onSearchChange={actions.onSearchTermChange}
            onStatusFilterChange={actions.onStatusFilterChange}
            onYearFilterChange={actions.onYearFilterChange}
          />
          <RecommendedSubjects
            recommendedSubjects={derived.suggestedSubjects}
            selectedSubjectSlug={selectedSubjectSlug}
            onOpenSubject={openSubjectDetail}
          />

          {mode === 'plan' ? (
            <MapaMobilePlanList
              availableSlugs={derived.availableSlugs}
              completed={completed}
              filteredSubjects={derived.filteredSubjects}
              selectedSubjectSlug={selectedSubjectSlug}
              subjectStatuses={subjectStatuses}
              onOpenSubject={openSubjectDetail}
              onToggleSubject={selection.toggleSubject}
            />
          ) : (
            <MapaMobileRouteView
              completed={completed}
              selectedSubject={selectedSubject}
              selectedSubjectSlug={selectedSubjectSlug}
              selectedStatus={selectedStatus}
              selectedUnlocks={selectedUnlocks}
              subjectStatuses={subjectStatuses}
              yearSummaries={derived.yearSummaries}
              onOpenSubject={openSubjectDetail}
            />
          )}

          <MapaQuickActions
            completedCount={completed.length}
            suggestedYearToComplete={derived.suggestedYearToComplete}
            onAutocompleteYear={handleAutocompleteYear}
            onRequestReset={() => setConfirmResetOpen(true)}
          />
        </div>
      </div>

      <SubjectDetailModal
        subject={detail?.subject ?? null}
        status={detail?.status ?? null}
        missing={detail?.missing ?? []}
        unlocks={detail?.unlocks ?? []}
        canOpen={detail ? canOpenSubjectPage(derived.availableSlugs, detail.subject.slug) : false}
        onClose={() => setDetailSubjectSlug(null)}
        onToggle={selection.toggleSubject}
      />

      <MapaResetDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </AppShell>
  );
}
