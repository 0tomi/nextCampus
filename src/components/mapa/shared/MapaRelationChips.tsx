import { cn } from '@/lib/utils';
import type { MapaVariant } from './MapaStatusBadge';

export type MapaRelationTone = 'neutral' | 'rose' | 'cyan';

export interface MapaRelationItem {
  slug: string;
  label: string;
  /** Per-chip tone; falls back to the group tone. */
  tone?: MapaRelationTone;
}

const RELATION_STYLES: Record<
  MapaVariant,
  { title: string; empty: string; list: string; chip: string; tones: Record<MapaRelationTone, string> }
> = {
  desktop: {
    title: 'mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/35',
    empty: 'rounded-md bg-white/5 px-3 py-2 text-xs text-white/45',
    list: 'flex flex-wrap gap-1.5',
    chip: 'rounded-md border px-2 py-1 text-[11px] font-semibold leading-4',
    tones: {
      neutral: 'border-white/10 bg-white/5 text-white/70',
      rose: 'border-rose-300/25 bg-rose-400/10 text-rose-100',
      cyan: 'border-cyan-300/25 bg-cyan-400/10 text-cyan-100',
    },
  },
  mobile: {
    title: 'mb-2 text-[10px] font-black uppercase tracking-[0.18em] text-white/38',
    empty: 'rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm text-white/42',
    list: 'flex flex-wrap gap-2',
    chip: 'rounded-full border px-3 py-2 text-[11px] font-bold leading-4',
    tones: {
      neutral: 'border-white/10 bg-white/5 text-white/70',
      rose: 'border-rose-300/20 bg-rose-400/10 text-rose-50',
      cyan: 'border-cyan-300/20 bg-cyan-400/10 text-cyan-50',
    },
  },
};

/** Titled group of related subjects (requirements, unlocks…) rendered as chips. */
export function MapaRelationChips({
  title,
  items,
  empty,
  variant,
  tone = 'neutral',
}: {
  title: string;
  items: readonly MapaRelationItem[];
  empty: string;
  variant: MapaVariant;
  tone?: MapaRelationTone;
}) {
  const styles = RELATION_STYLES[variant];

  return (
    <div>
      <p className={styles.title}>{title}</p>
      {items.length === 0 ? (
        <p className={styles.empty}>{empty}</p>
      ) : (
        <div className={styles.list}>
          {items.map((item) => (
            <span key={item.slug} className={cn(styles.chip, styles.tones[item.tone ?? tone])}>
              {item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
