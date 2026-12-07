import { cn } from '@heroui/react';
import { bandLabel, formatBand } from '@/lib/ielts';

const tone = (band: number) => (band >= 7 ? 'bg-success-soft text-success-soft-foreground' : band >= 5.5 ? 'bg-accent-soft text-accent-soft-foreground' : 'bg-warning-soft text-warning-soft-foreground');

export function BandBadge({ band, className }: { band: number | undefined; className?: string }) {
  if (band == null) return <span className="text-muted">—</span>;
  return <span className={cn('inline-flex min-w-10 justify-center rounded-lg px-2 py-0.5 text-sm font-extrabold tabular', tone(band), className)}>{formatBand(band)}</span>;
}

/** One skill's band: big figure, label and an optional raw score. */
export function BandTile({ label, band, sub, pending }: { label: string; band?: number; sub?: string; pending?: string }) {
  return (
    <div className="rounded-[20px] bg-white p-4 ring-1 ring-[#1e1f63]/[0.07] sm:p-5">
      <div className="latin w-fit text-[13px] font-bold text-[#1e1f63]/60">{label}</div>
      {band != null ? (
        <>
          <div className="mt-1 text-[34px] leading-[44px] font-black text-[#1e1f63] tabular">{formatBand(band)}</div>
          <div className="text-[12px] text-ink-2">{sub ?? bandLabel(band)}</div>
        </>
      ) : (
        <>
          <div className="mt-1 text-[34px] leading-[44px] font-black text-[#1e1f63]/15">—</div>
          <div className="truncate text-[12px] font-semibold text-[#b26d00]">{pending ?? 'در حال تصحیح'}</div>
        </>
      )}
    </div>
  );
}
