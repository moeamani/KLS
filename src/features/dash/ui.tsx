import type { ReactNode } from 'react';
import { useHref } from 'react-router';
import { Chip } from '@/components/base/badges/chip';
import { ButtonLink, type ButtonLinkProps } from '@/components/base/buttons/button';
import { formatBand } from '@/lib/ielts';
import type { MockBooking } from '@/types';
import { cx } from '@/utils/cx';
import { bookingChip } from './data';
import type { Icon } from './roles';

/** A page's title row: what this page is, one line on why, and its main actions. */
export function PageHead({ title, description, actions, eyebrow }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow ? <p className="text-body-2-medium text-text-tertiary">{eyebrow}</p> : null}
        <h1 className="text-title-1-semibold text-text-primary sm:text-[26px]">{title}</h1>
        {description ? <p className="max-w-2xl text-body-regular text-text-secondary">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** BoardUI card: rounded-3xl, hairline border, primary surface on the page ground. */
export function Card({
  title, description, action, children, className, bodyClassName, id,
}: { title?: ReactNode; description?: ReactNode; action?: ReactNode; children?: ReactNode; className?: string; bodyClassName?: string; id?: string }) {
  return (
    <section id={id} className={cx('flex min-w-0 flex-col rounded-[22px] shadow-[0_2px_4px_rgb(14_27_45/0.025)] border border-border-button-default bg-background-primary-default', className)}>
      {title || action ? (
        <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5">
          <div className="flex min-w-0 flex-col gap-0.5">
            {title ? <h2 className="text-headline-semibold text-text-primary">{title}</h2> : null}
            {description ? <p className="text-body-2-regular text-text-secondary">{description}</p> : null}
          </div>
          {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
        </div>
      ) : null}
      <div className={cx('min-w-0 p-4 sm:p-5', (title || action) && 'pt-3 sm:pt-3', bodyClassName)}>{children}</div>
    </section>
  );
}

/** A ButtonLink that takes a router path, so links work under the hash router. */
export function ToButton({ to, ...props }: Omit<ButtonLinkProps, 'href'> & { to: string }) {
  const href = useHref(to);
  return <ButtonLink href={href} {...props} />;
}

export function StatusChip({ booking, audience = 'staff', className }: { booking: MockBooking; audience?: 'staff' | 'student'; className?: string }) {
  const chip = bookingChip(booking, audience);
  return <Chip variant="subtle" color={chip.color} className={cx('whitespace-nowrap', className)}>{chip.label}</Chip>;
}

/** A band score with one decimal, in Persian digits; a dash until it exists. */
export function Band({ value, size = 'md', className }: { value?: number; size?: 'md' | 'lg'; className?: string }) {
  return (
    <span className={cx('tabular-nums text-text-primary', size === 'lg' ? 'text-display-3-semibold' : 'text-headline-semibold', value == null && 'text-text-tertiary', className)}>
      {formatBand(value)}
    </span>
  );
}

export function Empty({ icon: IconC, title, body, action, className }: { icon: Icon; title: string; body?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx('flex flex-col items-center gap-3 px-4 py-10 text-center', className)}>
      <span className="grid size-12 place-items-center rounded-full bg-accent-50 text-accent-500">
        <IconC className="size-6" aria-hidden />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-headline-semibold text-text-primary">{title}</p>
        {body ? <p className="text-body-regular text-text-secondary">{body}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** Label/value pairs, stacked on phones and in two columns from sm up. */
export function Facts({ items, className }: { items: { label: string; value: ReactNode }[]; className?: string }) {
  return (
    <dl className={cx('grid gap-x-6 gap-y-3 sm:grid-cols-2', className)}>
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-body-2-medium text-text-tertiary">{item.label}</dt>
          <dd className="truncate text-body-medium text-text-primary">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A small icon tile for list rows, in the brand tints. */
export function IconTile({ icon: IconC, tone = 'blue', className }: { icon: Icon; tone?: 'blue' | 'saffron' | 'navy' | 'lilac'; className?: string }) {
  const tones = {
    blue: 'bg-accent-50 text-accent-500',
    saffron: 'bg-saffron-50 text-saffron-700',
    navy: 'bg-accent-700 text-white',
    lilac: 'bg-accent-100 text-accent-700',
  } as const;
  return (
    <span className={cx('grid size-10 shrink-0 place-items-center rounded-2lg', tones[tone], className)}>
      <IconC className="size-5" aria-hidden />
    </span>
  );
}
