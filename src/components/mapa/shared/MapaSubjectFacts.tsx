import { cn } from '@/lib/utils';
import type { MapaVariant } from './MapaStatusBadge';

export interface MapaSubjectFact {
  label: string;
  value: number | string;
}

const FACT_STYLES: Record<MapaVariant, { grid: string; card: string; label: string; value: string }> = {
  desktop: {
    grid: 'grid grid-cols-3 gap-2 text-center',
    card: 'rounded-md bg-white/5 p-2',
    label: 'text-[10px] font-bold uppercase tracking-widest text-white/35',
    value: 'mt-1 text-sm font-black text-white',
  },
  mobile: {
    grid: 'grid grid-cols-3 gap-2',
    card: 'rounded-2xl border border-white/8 bg-white/[0.04] p-3',
    label: 'text-[10px] font-black uppercase tracking-[0.16em] text-white/36',
    value: 'mt-2 text-sm font-black text-white',
  },
};

export function MapaSubjectFacts({
  facts,
  variant,
}: {
  facts: readonly MapaSubjectFact[];
  variant: MapaVariant;
}) {
  const styles = FACT_STYLES[variant];

  return (
    <div className={styles.grid}>
      {facts.map((fact) => (
        <div key={fact.label} className={cn(styles.card)}>
          <p className={styles.label}>{fact.label}</p>
          <p className={styles.value}>{fact.value}</p>
        </div>
      ))}
    </div>
  );
}
