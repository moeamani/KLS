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
    <div className="rounded-[20px] bg-white p-4 ring-1 ring-border sm:p-5">
      <div className="latin flex w-fit items-center gap-2.5 text-[14px] font-semibold text-ink-2">
        <span aria-hidden className={cn('size-2 rounded-full ring-4', {
          Listening: 'bg-blue-500 ring-blue-100', Reading: 'bg-teal-500 ring-teal-100',
          Writing: 'bg-orange-500 ring-orange-100', Speaking: 'bg-pink-500 ring-pink-100',
        }[label])} />
        {label}
      </div>
      {band != null ? (
        <>
          <div className="mt-1 text-[34px] leading-[44px] font-extrabold text-foreground tabular">{formatBand(band)}</div>
          <div className="text-[12px] text-ink-2">{sub ?? bandLabel(band)}</div>
        </>
      ) : (
        <>
          <div className="mt-1 text-[34px] leading-[44px] font-extrabold text-foreground/15">—</div>
          <div className="truncate text-[12px] font-semibold text-[#b26d00]">{pending ?? 'در حال تصحیح'}</div>
        </>
      )}
    </div>
  );
}
