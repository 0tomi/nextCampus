import type { ReactNode } from 'react';
import {
  DESKTOP_STATUS_LABELS,
  MOBILE_STATUS_BADGE,
  MOBILE_STATUS_LABELS,
} from '@/lib/domain/mapa/mapaConstants';
import type { SubjectStatus } from '@/lib/domain/mapa/types';
import { cn } from '@/lib/utils';

export type MapaVariant = 'desktop' | 'mobile';

const DESKTOP_STATUS_BADGE: Record<SubjectStatus, string> = {
  COMPLETED: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-200',
  UNLOCKED: 'border-amber-300/30 bg-amber-400/10 text-amber-200',
  LOCKED: 'border-white/10 bg-white/5 text-white/45',
};

const BADGE_STYLES: Record<MapaVariant, { base: string; tones: Record<SubjectStatus, string>; labels: Record<SubjectStatus, string> }> = {
  desktop: {
    base: 'rounded-md border px-2 py-1 text-[10px] font-black uppercase tracking-widest',
    tones: DESKTOP_STATUS_BADGE,
    labels: DESKTOP_STATUS_LABELS,
  },
  mobile: {
    base: 'rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em]',
    tones: MOBILE_STATUS_BADGE,
    labels: MOBILE_STATUS_LABELS,
  },
};

export function MapaStatusBadge({
  status,
  variant,
  className,
  children,
}: {
  status: SubjectStatus;
  variant: MapaVariant;
  className?: string;
  /** Overrides the default status label. */
  children?: ReactNode;
}) {
  const styles = BADGE_STYLES[variant];

  return (
    <span className={cn(styles.base, styles.tones[status], className)}>
      {children ?? styles.labels[status]}
    </span>
  );
}
