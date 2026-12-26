import type { ComponentProps, ReactNode } from 'react';
import { Link } from 'react-router';
import { Avatar, AvatarFallback } from '@/components/shadcn/avatar';
import { Badge, type BadgeVariant } from '@/components/shadcn/badge';
import { Button } from '@/components/shadcn/button';
import { initials } from '@/lib/format';
import { formatBand } from '@/lib/ielts';
import { cn } from '@/lib/utils';
import type { MockBooking } from '@/types';
import { bookingChip } from './data';
import type { Icon } from './roles';

/** A page's title row: what this page is, one line on why, and its main actions. */
export function PageHead({ title, description, actions, eyebrow }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow ? <p className="text-body-2-medium text-muted-foreground">{eyebrow}</p> : null}
        <h1 className="text-title-1-semibold text-foreground sm:text-[26px]">{title}</h1>
        {description ? <p className="max-w-2xl text-body-regular text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** A panel card: rounded-3xl, hairline border and a soft shadow on the page ground. */
export function Card({
  title, description, action, children, className, bodyClassName, id,
}: { title?: ReactNode; description?: ReactNode; action?: ReactNode; children?: ReactNode; className?: string; bodyClassName?: string; id?: string }) {
  return (
    <section id={id} className={cn('flex min-w-0 flex-col rounded-3xl border border-border bg-card shadow-card', className)}>
      {title || action ? (
        <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5">
          <div className="flex min-w-0 flex-col gap-0.5">
            {title ? <h2 className="text-headline-semibold text-foreground">{title}</h2> : null}
            {description ? <p className="text-body-2-regular text-muted-foreground">{description}</p> : null}
          </div>
          {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
        </div>
      ) : null}
      <div className={cn('min-w-0 p-4 sm:p-5', (title || action) && 'pt-3 sm:pt-3', bodyClassName)}>{children}</div>
    </section>
  );
}

/** A shadcn Button that is a router link, so it works under the hash router. */
export function ToButton({ to, children, ...props }: Omit<ComponentProps<typeof Button>, 'asChild'> & { to: string }) {
  return (
    <Button asChild {...props}>
      <Link to={to}>{children}</Link>
    </Button>
  );
}

/** Status tone → Badge variant, on the KLS ramps. */
export const TONE_BADGE = { default: 'secondary', accent: 'soft', success: 'success', warning: 'warning', danger: 'danger' } as const satisfies Record<string, BadgeVariant>;

export function StatusChip({ booking, audience = 'staff', className }: { booking: MockBooking; audience?: 'staff' | 'student'; className?: string }) {
  const chip = bookingChip(booking, audience);
  return <Badge variant={TONE_BADGE[chip.tone]} className={className}>{chip.label}</Badge>;
}

/** A band score with one decimal, in Persian digits; a dash until it exists. */
export function Band({ value, size = 'md', className }: { value?: number; size?: 'md' | 'lg'; className?: string }) {
  return (
    <span className={cn('tabular-nums text-foreground', size === 'lg' ? 'text-display-3-semibold' : 'text-headline-semibold', value == null && 'text-muted-foreground', className)}>
      {formatBand(value)}
    </span>
  );
}

export function Empty({ icon: IconC, title, body, action, className }: { icon: Icon; title: string; body?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-4 py-10 text-center', className)}>
      <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary">
        <IconC className="size-6" aria-hidden />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-headline-semibold text-foreground">{title}</p>
        {body ? <p className="text-body-regular text-muted-foreground">{body}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** Label/value pairs, stacked on phones and in two columns from sm up. */
export function Facts({ items, className }: { items: { label: string; value: ReactNode }[]; className?: string }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-3 sm:grid-cols-2', className)}>
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-body-2-medium text-muted-foreground">{item.label}</dt>
          <dd className="truncate text-body-medium text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A small icon tile for list rows, in the brand tints. */
export function IconTile({ icon: IconC, tone = 'blue', className }: { icon: Icon; tone?: 'blue' | 'saffron' | 'navy' | 'lilac'; className?: string }) {
  const tones = {
    blue: 'bg-primary-soft text-primary',
    saffron: 'bg-[color:var(--kl-saffron-50)] text-[color:var(--kl-saffron-700)]',
    navy: 'bg-[color:var(--kl-blue-700)] text-white',
    lilac: 'bg-primary-soft-hover text-primary-soft-foreground',
  } as const;
  return (
    <span className={cn('grid size-10 shrink-0 place-items-center rounded-2lg', tones[tone], className)}>
      <IconC className="size-5" aria-hidden />
    </span>
  );
}

/** Initials in a round tile: green for most people, saffron to set authors apart. 32px, or 40px at `lg`. */
export function UserAvatar({ name, size = 'default', tone = 'green', className }: { name: string; size?: 'default' | 'lg'; tone?: 'green' | 'saffron'; className?: string }) {
  return (
    <Avatar size={size} className={className}>
      <AvatarFallback className={cn(tone === 'saffron' && 'bg-[color:var(--kl-saffron-50)] text-[color:var(--kl-saffron-700)]')}>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

export type Stat = { icon: Icon; label: string; value: string; delta: string; deltaTone?: 'success' | 'danger' | 'neutral' };

/** The KPI row: label and icon tile on top, a large value and a delta badge below. Two up on phones, four from lg. */
export function StatCards({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <div className={cn('grid w-full grid-cols-2 gap-4 lg:grid-cols-4', className)}>
      {stats.map((stat) => (
        <section key={stat.label} className="grid min-h-[116px] min-w-0 content-between gap-3 rounded-3xl border border-border bg-card p-4 shadow-card">
          <div className="flex items-start justify-between gap-2">
            <p className="text-body-medium text-muted-foreground">{stat.label}</p>
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-soft-foreground">
              <stat.icon className="size-4" aria-hidden />
            </span>
          </div>
          <div className="flex w-full flex-wrap items-baseline gap-2">
            <p className="text-title-1-semibold text-foreground tabular-nums">{stat.value}</p>
            <Badge variant={stat.deltaTone === 'success' ? 'success' : stat.deltaTone === 'danger' ? 'danger' : 'secondary'}>{stat.delta}</Badge>
          </div>
        </section>
      ))}
    </div>
  );
}
