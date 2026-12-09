import { cn } from '@/lib/utils';

export function MetricCard({
  label,
  value,
  tone,
  compact = false,
}: {
  label: string;
  value: number | string;
  tone: 'emerald' | 'amber' | 'slate';
  compact?: boolean;
}) {
  const toneClassName = {
    emerald: 'border-emerald-300/20 bg-emerald-400/9 text-emerald-50',
    amber: 'border-amber-300/20 bg-amber-300/9 text-amber-50',
    slate: 'border-white/10 bg-white/[0.04] text-white',
  }[tone];

  return (
    <div className={cn('rounded-[20px] border p-3', toneClassName, compact && 'rounded-[18px] p-2.5')}>
      <p className="text-[10px] font-black uppercase tracking-[0.18em] opacity-68">{label}</p>
      <p className={cn('mt-2 font-black', compact ? 'text-xl' : 'text-2xl')}>{value}</p>
    </div>
  );
}
