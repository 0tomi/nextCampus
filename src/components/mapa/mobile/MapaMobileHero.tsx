import { GraduationCap, Radar } from 'lucide-react';
import { STATUS_PLURAL_LABELS } from '@/lib/domain/mapa/mapaConstants';
import { cn } from '@/lib/utils';
import { MetricCard } from './MapaMetricCard';

export type MobileMapaMode = 'plan' | 'ruta';

export function MapaMobileHero({
  completedCount,
  lockedCount,
  progressPercentage,
  unlockedCount,
}: {
  completedCount: number;
  lockedCount: number;
  progressPercentage: number;
  unlockedCount: number;
}) {
  return (
    <section className="px-[18px] pt-4">
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#131313] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.34)]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.06),transparent_35%,rgba(34,211,238,0.12)_78%,transparent)]" />
        <div className="pointer-events-none absolute -right-10 top-[-26px] size-36 rounded-full bg-cyan-300/16 blur-3xl" />
        <div className="pointer-events-none absolute left-[-24px] bottom-[-42px] size-32 rounded-full bg-amber-300/12 blur-3xl" />

        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-100/62">Seguimiento personal</p>
            <p role="heading" aria-level={1} className="mt-2 max-w-[14rem] text-[28px] font-black leading-[1.02] tracking-[-0.04em] text-white">
              Calculá tu camino materia por materia
            </p>
            <p className="mt-3 max-w-[16.5rem] text-[13px] leading-5 text-white/60">
              Marcá lo que ya cursaste y descubrí enseguida qué materias ya tenés listas para seguir.
            </p>
          </div>

          <div className="relative shrink-0">
            <div
              className="grid size-[84px] place-items-center rounded-full"
              style={{ background: `conic-gradient(#fde68a 0 ${progressPercentage}%, rgba(255,255,255,0.1) ${progressPercentage}% 100%)` }}
            >
              <div className="grid size-[64px] place-items-center rounded-full bg-[#111111] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
                <div className="text-center">
                  <span className="block text-xl font-black leading-none text-white">{progressPercentage}%</span>
                  <span className="mt-1 block text-[9px] font-black uppercase tracking-[0.18em] text-white/38">avance</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-3 gap-2.5">
          <MetricCard label={STATUS_PLURAL_LABELS.COMPLETED} value={completedCount} tone="emerald" />
          <MetricCard label={STATUS_PLURAL_LABELS.UNLOCKED} value={unlockedCount} tone="amber" />
          <MetricCard label={STATUS_PLURAL_LABELS.LOCKED} value={lockedCount} tone="slate" />
        </div>
      </div>
    </section>
  );
}

export function MapaModeTabs({ mode, onChange }: { mode: MobileMapaMode; onChange: (mode: MobileMapaMode) => void }) {
  return (
    <section className="px-[18px]">
      <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          {([
            { id: 'plan', label: 'Calculá', icon: GraduationCap },
            { id: 'ruta', label: 'Ruta', icon: Radar },
          ] as const).map((view) => {
            const active = mode === view.id;
            const Icon = view.icon;

            return (
              <button
                key={view.id}
                type="button"
                onClick={() => onChange(view.id)}
                className={cn(
                  'flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[14px] text-sm font-black transition',
                  active
                    ? 'bg-gradient-to-r from-amber-300 to-cyan-300 text-black shadow-[0_10px_30px_rgba(34,211,238,0.14)]'
                    : 'bg-transparent text-white/58 hover:bg-white/5 hover:text-white',
                )}
              >
                <Icon className="size-4" />
                {view.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
