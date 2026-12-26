import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/shadcn/badge';
import { Progress } from '@/components/shadcn/progress';
import { faNumber } from '@/lib/format';
import { formatBand } from '@/lib/ielts';
import { cn as cx } from '@/lib/utils';
import type { BandPoint } from './data';

// Chart cards: a headline that follows the hovered point, a delta badge, a small legend
// and a quiet chart. KLS chart tokens only.

const tick = { fontSize: 12, fill: 'var(--color-muted-foreground)' };
const faTick = (v: number) => faNumber(v);

function delta(now?: number, before?: number) {
  if (now == null || before == null) return null;
  const d = Math.round((now - before) * 10) / 10;
  if (d === 0) return { label: 'بدون تغییر', variant: 'secondary' as const };
  return { label: `${d > 0 ? '+' : '−'}${formatBand(Math.abs(d))}`, variant: d > 0 ? ('success' as const) : ('danger' as const) };
}

/** Overall band across released mocks; hover a point to read that exam. */
export function BandTrendCard({ points, className }: { points: BandPoint[]; className?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const shown = points.filter((p) => p.overall != null);
  const index = active ?? shown.length - 1;
  const point = shown[index];
  const change = delta(point?.overall, shown[index - 1]?.overall);
  const data = shown.map((p, i) => ({ i, label: p.title, overall: p.overall }));

  return (
    <section className={cx('flex min-h-[300px] min-w-0 flex-col gap-4 rounded-3xl border border-border bg-card px-4 pt-4 pb-3 shadow-card sm:px-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-body-medium text-muted-foreground">{active == null ? 'نمره کلی آخرین آزمون' : point?.title}</p>
          <div className="flex items-center gap-2">
            <p key={index} className="animate-number-fade text-title-1-semibold text-foreground tabular-nums">{formatBand(point?.overall)}</p>
            {change ? <Badge variant={change.variant} className="tabular-nums">{change.label}</Badge> : null}
          </div>
          <p className="text-body-2-medium text-muted-foreground">{shown.length > 1 ? `نسبت به آزمون قبل` : 'برای دیدن روند، آزمون بعدی را بدهید'}</p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 text-body-2-medium text-muted-foreground">
          <span className="size-2 rounded-full bg-chart-1 ring-4 ring-[color:var(--kl-blue-100)] me-1" aria-hidden /> Overall
        </span>
      </div>
      <div className="min-h-36 flex-1" aria-hidden={shown.length === 0}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
            onMouseMove={(s) => { const i = Number(s?.activeTooltipIndex); if (s?.isTooltipActive && Number.isFinite(i)) setActive(i); }}
            onMouseLeave={() => setActive(null)}
          >
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <YAxis width={28} domain={[4, 9]} ticks={[4, 5, 6, 7, 8, 9]} tickFormatter={faTick} tickLine={false} axisLine={false} tick={tick} />
            <XAxis dataKey="i" tickFormatter={(i: number) => faNumber(i + 1)} tickLine={false} axisLine={false} tickMargin={10} tick={tick} />
            <Tooltip content={() => null} cursor={{ stroke: 'var(--color-chart-cursor)', strokeDasharray: '4 4' }} />
            <Line type="monotone" dataKey="overall" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--color-chart-1)', strokeWidth: 0 }} activeDot={{ r: 6, fill: 'var(--color-chart-2)', stroke: 'var(--color-card)', strokeWidth: 2 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

/** Four skills side by side as bars out of 9. The weakest is marked so it reads at a glance. */
export function SkillBars({ point, className }: { point?: BandPoint; className?: string }) {
  const skills = [
    { key: 'listening', label: 'Listening', value: point?.listening },
    { key: 'reading', label: 'Reading', value: point?.reading },
    { key: 'writing', label: 'Writing', value: point?.writing },
    { key: 'speaking', label: 'Speaking', value: point?.speaking },
  ];
  const known = skills.filter((s) => s.value != null).map((s) => s.value!);
  const weakest = known.length ? Math.min(...known) : undefined;
  return (
    <ul className={cx('flex flex-col gap-3.5', className)}>
      {skills.filter((s) => s.value != null).map((s) => {
        const weak = s.value != null && s.value === weakest && known.length > 1;
        return (
          <li key={s.key} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="latin text-body-medium text-foreground">{s.label}</span>
              <span className="flex items-center gap-2">
                {weak ? <Badge variant="warning">تمرین بیشتر</Badge> : null}
                <span className="text-body-semibold text-foreground tabular-nums">{formatBand(s.value)}</span>
              </span>
            </div>
            <Progress
              aria-label={`${s.label} ${formatBand(s.value)} از ۹`}
              value={((s.value ?? 0) / 9) * 100}
              indicatorClassName={weak ? 'bg-[color:var(--kl-saffron-500)]' : 'bg-chart-1'}
            />
          </li>
        );
      })}
    </ul>
  );
}

/** Grouped bars per category (e.g. seats booked against capacity per session). */
export function BarsCard({
  title, value, caption, data, series, className,
}: {
  title: string;
  value: string;
  caption?: string;
  data: { label: string; [key: string]: string | number }[];
  series: { key: string; label: string; color: string }[];
  className?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const point = active != null ? data[active] : null;
  return (
    <section className={cx('flex min-h-[300px] min-w-0 flex-col gap-4 rounded-3xl border border-border bg-card px-4 pt-4 pb-3 shadow-card sm:px-5', className)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-body-medium text-muted-foreground">{point ? point.label : title}</p>
          <p key={active ?? 'all'} className="animate-number-fade text-title-1-semibold text-foreground tabular-nums">
            {point ? series.map((s) => faNumber(Number(point[s.key]))).join(' / ') : value}
          </p>
          {caption ? <p className="text-body-2-medium text-muted-foreground">{caption}</p> : null}
        </div>
        <dl className="flex shrink-0 flex-wrap items-center gap-3 text-body-2-medium text-muted-foreground">
          {series.map((s) => (
            <div key={s.key} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
              <dt>{s.label}</dt>
            </div>
          ))}
        </dl>
      </div>
      <div className="min-h-36 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            barGap={3}
            margin={{ top: 4, right: 6, bottom: 0, left: 0 }}
            onMouseMove={(s) => { const i = Number(s?.activeTooltipIndex); if (s?.isTooltipActive && Number.isFinite(i)) setActive(i); }}
            onMouseLeave={() => setActive(null)}
          >
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <YAxis width={28} allowDecimals={false} tickFormatter={faTick} tickLine={false} axisLine={false} tick={tick} />
            <XAxis dataKey="short" tickLine={false} axisLine={false} tickMargin={10} tick={tick} interval={0} />
            <Tooltip content={() => null} cursor={{ fill: 'var(--color-background-secondary-default)' }} />
            {series.map((s) => (
              <Bar key={s.key} dataKey={s.key} fill={s.color} radius={[6, 6, 2, 2]} maxBarSize={22} isAnimationActive={false} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
