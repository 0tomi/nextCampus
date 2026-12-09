import { Filter, Search } from 'lucide-react';
import { MAPA_YEARS, STATUS_PLURAL_LABELS, YEAR_SHORT_LABELS } from '@/lib/domain/mapa/mapaConstants';
import type { StatusFilter, YearFilter } from '@/hooks/useMapaState';
import { cn } from '@/lib/utils';

export function MapaSearchFilters({
  searchTerm,
  statusFilter,
  yearFilter,
  onSearchChange,
  onStatusFilterChange,
  onYearFilterChange,
}: {
  searchTerm: string;
  statusFilter: StatusFilter;
  yearFilter: YearFilter;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: StatusFilter) => void;
  onYearFilterChange: (value: YearFilter) => void;
}) {
  return (
    <>
      <section className="flex flex-col gap-3 px-[18px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/28" />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Buscar materia o código"
            placeholder="Buscar materia o código"
            className="h-12 w-full rounded-2xl border border-white/10 bg-[#151515] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-cyan-300/40 focus:bg-white/[0.06]"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button type="button" onClick={() => onYearFilterChange('ALL')} className={yearFilterButtonClassName(yearFilter === 'ALL')}>
            Todos
          </button>
          {MAPA_YEARS.map((year) => (
            <button key={year} type="button" onClick={() => onYearFilterChange(year)} className={yearFilterButtonClassName(yearFilter === year)}>
              {YEAR_SHORT_LABELS[year]}
            </button>
          ))}
        </div>
      </section>

      <section className="px-[18px]">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {([
            { value: 'ALL', label: 'Todas' },
            { value: 'UNLOCKED', label: STATUS_PLURAL_LABELS.UNLOCKED },
            { value: 'LOCKED', label: STATUS_PLURAL_LABELS.LOCKED },
            { value: 'COMPLETED', label: STATUS_PLURAL_LABELS.COMPLETED },
          ] as const).map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => onStatusFilterChange(filter.value)}
              className={cn(
                'inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-[11px] font-black uppercase tracking-[0.16em] transition',
                statusFilter === filter.value
                  ? 'border-amber-300/30 bg-amber-300/12 text-amber-50'
                  : 'border-white/10 bg-transparent text-white/48 hover:text-white/74',
              )}
            >
              <Filter className="size-3.5" />
              {filter.label}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function yearFilterButtonClassName(isActive: boolean) {
  return cn(
    'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-[11px] font-black uppercase tracking-[0.18em] transition',
    isActive ? 'border-cyan-300/35 bg-cyan-300/12 text-cyan-50' : 'border-white/10 bg-transparent text-white/45 hover:text-white/74',
  );
}
