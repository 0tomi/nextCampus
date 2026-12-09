import { Layers3, RefreshCw, Sparkles } from 'lucide-react';
import { YEAR_SHORT_LABELS } from '@/lib/domain/mapa/mapaConstants';

export function MapaQuickActions({
  completedCount,
  suggestedYearToComplete,
  onAutocompleteYear,
  onRequestReset,
}: {
  completedCount: number;
  suggestedYearToComplete: 2 | 3 | 4 | 5 | null;
  onAutocompleteYear: (year: 2 | 3 | 4 | 5) => void;
  onRequestReset: () => void;
}) {
  return (
    <section className="px-[18px]">
      <div className="rounded-[24px] border border-white/10 bg-[#141414] p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/38">Atajos</p>
            <h2 className="mt-1 text-lg font-black text-white">Acciones rápidas</h2>
          </div>
          <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white/5 text-white/52">
            <Layers3 className="size-4.5" />
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-2.5">
          {suggestedYearToComplete ? (
            <button
              type="button"
              onClick={() => onAutocompleteYear(suggestedYearToComplete)}
              className="flex min-h-12 cursor-pointer items-center justify-between rounded-2xl border border-emerald-300/20 bg-emerald-400/10 px-4 text-left transition hover:bg-emerald-400/14"
            >
              <span>
                <span className="block text-[11px] font-black uppercase tracking-[0.16em] text-emerald-50">Marcar año completo</span>
                <span className="mt-1 block text-sm font-bold text-white">Completar {YEAR_SHORT_LABELS[suggestedYearToComplete]} de una vez</span>
              </span>
              <Sparkles className="size-4.5 text-emerald-100" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={onRequestReset}
            disabled={completedCount === 0}
            className="flex min-h-12 cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 text-left transition hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>
              <span className="block text-[11px] font-black uppercase tracking-[0.16em] text-white/45">Empezar de nuevo</span>
              <span className="mt-1 block text-sm font-bold text-white">Reiniciar las materias marcadas</span>
            </span>
            <RefreshCw className="size-4.5 text-white/58" />
          </button>
        </div>
      </div>
    </section>
  );
}
