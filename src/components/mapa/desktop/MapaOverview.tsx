import Link from 'next/link';
import { ArrowRight, Filter, GraduationCap, Map, Search } from 'lucide-react';
import { STATUS_PLURAL_LABELS } from '@/lib/domain/mapa/mapaConstants';
import type { MapaDerivedState, StatusFilter } from '@/hooks/useMapaState';
import { cn } from '@/lib/utils';
import type { MapaProgressState, DesktopMapaActions } from './types';
import { MapaQuickPanels } from './MapaQuickPanels';
import { SubjectDetailPanel } from './SubjectDetailPanel';

const STATUS_FILTERS: readonly StatusFilter[] = ['ALL', 'UNLOCKED', 'LOCKED', 'COMPLETED'];

export function MapaOverviewSection({
  actions,
  derived,
  progress,
  searchTerm,
  statusFilter,
}: {
  actions: DesktopMapaActions;
  derived: MapaDerivedState;
  progress: MapaProgressState;
  searchTerm: string;
  statusFilter: StatusFilter;
}) {
  return (
    <section className="overflow-hidden rounded-md border border-white/8 bg-surface-1 shadow-2xl">
      <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="p-5 sm:p-6">
          <MapaOverviewHeader
            completedCount={progress.completedCount}
            progressPercentage={progress.progressPercentage}
            unlockedCount={progress.unlockedCount}
          />
          <MapaProgressBar progressPercentage={progress.progressPercentage} />
          <MapaToolbar
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            onSearchTermChange={actions.onSearchTermChange}
            onStatusFilterChange={actions.onStatusFilterChange}
          />
          <MapaQuickPanels actions={actions} derived={derived} />
        </div>
        <SubjectDetailPanel actions={actions} completed={progress.completed} derived={derived} />
      </div>
    </section>
  );
}

function MapaOverviewHeader({
  completedCount,
  progressPercentage,
  unlockedCount,
}: {
  completedCount: number;
  progressPercentage: number;
  unlockedCount: number;
}) {
  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
      <div className="max-w-3xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-amber-300">
          <GraduationCap className="size-4" />
          Plan 2010 · FCYT UADER
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            Mapa de correlativas
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/62">
            Seleccioná una materia para ver sus requisitos. Usá el botón de cada materia para marcar tu avance.
          </p>
        </div>
      </div>
      <div className="w-full space-y-2 sm:min-w-[360px] xl:w-auto">
        <VisualMapLink />
        <MapaStats
          completedCount={completedCount}
          progressPercentage={progressPercentage}
          unlockedCount={unlockedCount}
        />
      </div>
    </div>
  );
}

function VisualMapLink() {
  return (
    <Link
      href="/mapa/visual"
      className="group flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-md border border-cyan-300/20 bg-cyan-300/8 px-3 py-2.5 text-left shadow-[0_0_22px_rgba(103,232,249,0.04)] transition hover:border-cyan-200/45 hover:bg-cyan-300/12"
    >
      <span className="flex items-center gap-3">
        <span className="inline-flex size-9 items-center justify-center rounded bg-cyan-200 text-black shadow-[0_0_18px_rgba(103,232,249,0.18)]">
          <Map className="size-4.5" />
        </span>
        <span>
          <span className="block text-xs font-black uppercase tracking-wider text-cyan-100">
            Vista visual
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/38">
            Recorrido animado
          </span>
        </span>
      </span>
      <ArrowRight className="size-4 text-cyan-100/45 transition group-hover:translate-x-0.5 group-hover:text-cyan-100" />
    </Link>
  );
}

function MapaStats({
  completedCount,
  progressPercentage,
  unlockedCount,
}: {
  completedCount: number;
  progressPercentage: number;
  unlockedCount: number;
}) {
  return (
    <div className="grid min-w-0 grid-cols-3 gap-2">
      <MapaStatCard tone="emerald" label={STATUS_PLURAL_LABELS.COMPLETED} value={completedCount} />
      <MapaStatCard tone="amber" label={STATUS_PLURAL_LABELS.UNLOCKED} value={unlockedCount} />
      <MapaStatCard tone="neutral" label="Avance" value={`${progressPercentage}%`} />
    </div>
  );
}

function MapaStatCard({ label, tone, value }: { label: string; tone: 'emerald' | 'amber' | 'neutral'; value: number | string }) {
  return (
    <div
      className={cn(
        'rounded-md border p-3',
        tone === 'emerald' && 'border-emerald-400/20 bg-emerald-500/8',
        tone === 'amber' && 'border-amber-400/20 bg-amber-500/8',
        tone === 'neutral' && 'border-white/10 bg-white/5',
      )}
    >
      <p
        className={cn(
          'text-[10px] font-black uppercase tracking-widest',
          tone === 'emerald' && 'text-emerald-200/70',
          tone === 'amber' && 'text-amber-200/70',
          tone === 'neutral' && 'text-white/45',
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          'mt-2 text-2xl font-black',
          tone === 'emerald' && 'text-emerald-200',
          tone === 'amber' && 'text-amber-200',
          tone === 'neutral' && 'text-white',
        )}
      >
        {value}
      </p>
    </div>
  );
}

function MapaProgressBar({ progressPercentage }: { progressPercentage: number }) {
  return (
    <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/6">
      <div
        className="h-full w-full bg-gradient-to-r from-emerald-300 via-amber-300 to-orange-400 transition-[clip-path] duration-250 ease-out"
        style={{ clipPath: `inset(0 ${100 - Math.min(Math.max(progressPercentage, 0), 100)}% 0 0 round 9999px)` }}
      />
    </div>
  );
}

function MapaToolbar({
  onSearchTermChange,
  onStatusFilterChange,
  searchTerm,
  statusFilter,
}: {
  onSearchTermChange: (value: string) => void;
  onStatusFilterChange: (filter: StatusFilter) => void;
  searchTerm: string;
  statusFilter: StatusFilter;
}) {
  return (
    <div className="mt-6 flex flex-col gap-3 border-t border-white/6 pt-5 xl:flex-row xl:items-center xl:justify-between">
      <div className="relative w-full xl:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/30" />
        <input
          type="search"
          aria-label="Buscar por materia o código"
          placeholder="Buscar por materia o código"
          value={searchTerm}
          onChange={(event) => onSearchTermChange(event.target.value)}
          className="w-full rounded-md border border-white/10 bg-black/20 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-amber-300/55 focus:bg-white/7"
        />
      </div>
      <StatusFilterButtons statusFilter={statusFilter} onStatusFilterChange={onStatusFilterChange} />
    </div>
  );
}

function StatusFilterButtons({
  onStatusFilterChange,
  statusFilter,
}: {
  onStatusFilterChange: (filter: StatusFilter) => void;
  statusFilter: StatusFilter;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {STATUS_FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          onClick={() => onStatusFilterChange(filter)}
          className={cn(
            'inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs font-bold transition',
            statusFilter === filter
              ? 'border-amber-300/50 bg-amber-300/12 text-amber-100'
              : 'border-white/10 bg-white/5 text-white/60 hover:bg-white/8 hover:text-white',
          )}
        >
          <Filter className="size-3.5" />
          {filter === 'ALL' ? 'Todas' : STATUS_PLURAL_LABELS[filter]}
        </button>
      ))}
    </div>
  );
}
