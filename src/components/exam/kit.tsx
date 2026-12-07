import { cn } from '@heroui/react';
import type { ComponentType, ReactNode, SVGProps } from 'react';
import { Shape } from '@/pages/landing/ui';
import type { ShapeKind } from '@/pages/landing/shapes';

/**
 * The building blocks of every page around the exam (choosing, briefing, entry
 * pass, placement, finish, report). Two rules hold them together:
 *
 * - A page is a `Screen`: at least one viewport tall, with its main action in an
 *   `ActionBar` pinned to the bottom edge. The action is on screen at every size,
 *   from a phone held sideways to a wide monitor, and the content scrolls under it.
 * - One look: white panels on the light ground, navy type, the KLS blue for
 *   selection and saffron only for small highlights.
 */

export type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const WIDTH = { sm: 'max-w-[640px]', md: 'max-w-[760px]', lg: 'max-w-[1040px]' } as const;
export type Width = keyof typeof WIDTH;

export function Screen({ children, bar, width = 'md', className }: { children: ReactNode; bar?: ReactNode; width?: Width; className?: string }) {
  return (
    // The shell's header is 3.5rem tall (3rem on short screens, where it scrolls away).
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col short:min-h-dvh">
      <div className={cn('mx-auto w-full flex-1 px-4 pt-6 pb-10 sm:px-6 sm:pt-10 short:pt-4 short:pb-6', WIDTH[width], className)}>{children}</div>
      {bar ? <ActionBar width={width}>{bar}</ActionBar> : null}
    </div>
  );
}

export function ActionBar({ children, width = 'md' }: { children: ReactNode; width?: Width }) {
  return (
    <div className="no-print sticky bottom-0 z-20 border-t border-[#1e1f63]/[0.08] bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
      <div className={cn('mx-auto flex w-full items-center gap-2.5 px-4 py-3 sm:gap-3 sm:px-6 short:py-2', WIDTH[width])}>{children}</div>
    </div>
  );
}

/** Page title: a small eyebrow, the heading, and one line under it. */
export function Title({ eyebrow, title, sub, className }: { eyebrow?: ReactNode; title: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <header className={className}>
      {eyebrow ? (
        <p className="flex items-center gap-2 text-[13px] font-extrabold text-[#1e1f63]/65">
          <Shape kind="star" className="size-3 shrink-0" color="#e3961a" />
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-2 text-[clamp(1.6rem,3.4vw,2.4rem)] leading-[1.3] font-black text-[#1e1f63] short:text-[1.4rem]">{title}</h1>
      {sub ? <p className="mt-2 max-w-2xl text-[15px] leading-7 text-ink-2 short:hidden">{sub}</p> : null}
    </header>
  );
}

/** A white panel. `pad={false}` for edge-to-edge lists. */
export function Panel({ children, className, pad = true, as: Tag = 'section' }: { children: ReactNode; className?: string; pad?: boolean; as?: 'section' | 'div' | 'article' }) {
  return <Tag className={cn('rounded-[24px] bg-white shadow-[0_1px_2px_rgb(18_19_58/0.04)] ring-1 ring-[#1e1f63]/[0.07]', pad && 'p-5 sm:p-6', className)}>{children}</Tag>;
}

export function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-baseline justify-between gap-3">
      <span className="text-[13.5px] font-extrabold text-[#1e1f63]">{children}</span>
      {hint ? <span className="text-[12px] text-muted">{hint}</span> : null}
    </div>
  );
}

/** A pill track of two to four short choices. */
export function Segmented<T extends string>({ label, value, onChange, options, className }: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { id: T; label: ReactNode }[];
  className?: string;
}) {
  return (
    <fieldset className={className}>
      <legend className="contents"><Label>{label}</Label></legend>
      <div role="radiogroup" aria-label={label} className="flex w-full gap-1 rounded-full bg-[#eef0fb] p-1">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.id)}
              className={cn('h-10 min-w-0 flex-1 truncate rounded-full px-3 text-[14px] font-bold outline-none transition-[background-color,color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-focus',
                on ? 'bg-white text-[#1e1f63] shadow-[0_1px_3px_rgb(18_19_58/0.14)]' : 'text-[#1e1f63]/60 hover:text-[#1e1f63]')}>
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export interface OptionItem<T extends string> {
  id: T;
  title: ReactNode;
  sub?: ReactNode;
  /** Shown at the end of the row: a price, a duration. */
  side?: ReactNode;
  icon?: Icon;
  disabled?: boolean;
}

/** Radio cards: a title, one line under it, and an optional value at the end. */
export function Options<T extends string>({ label, hint, value, onChange, options, cols = 1, className }: {
  label: string;
  hint?: ReactNode;
  value: T;
  onChange: (value: T) => void;
  options: OptionItem<T>[];
  cols?: 1 | 2 | 4;
  className?: string;
}) {
  return (
    <fieldset className={className}>
      <legend className="contents"><Label hint={hint}>{label}</Label></legend>
      <div role="radiogroup" aria-label={label} className={cn('grid gap-2', cols === 2 && 'sm:grid-cols-2', cols === 4 && 'grid-cols-2 lg:grid-cols-4')}>
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button key={o.id} type="button" role="radio" aria-checked={on} disabled={o.disabled} onClick={() => onChange(o.id)}
              className={cn('flex min-h-14 items-center gap-3 rounded-2xl px-3.5 py-3 text-start outline-none transition-[background-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-45',
                on ? 'bg-[#f5f6fe] ring-2 ring-[#2f3194]' : 'bg-white ring-1 ring-[#1e1f63]/[0.12] hover:ring-[#1e1f63]/30')}>
              <span aria-hidden className={cn('grid size-[18px] shrink-0 place-items-center rounded-full ring-2 transition-colors', on ? 'bg-[#2f3194] ring-[#2f3194]' : 'ring-[#1e1f63]/25')}>
                {on ? <span className="size-1.5 rounded-full bg-white" /> : null}
              </span>
              {o.icon ? <o.icon className={cn('size-[18px] shrink-0', on ? 'text-[#2f3194]' : 'text-[#1e1f63]/55')} /> : null}
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] leading-6 font-extrabold text-[#1e1f63]">{o.title}</span>
                {o.sub ? <span className="block text-[12.5px] leading-5 text-ink-2">{o.sub}</span> : null}
              </span>
              {o.side ? <span className="shrink-0 text-end text-[12.5px] leading-5 font-bold text-[#1e1f63]/75">{o.side}</span> : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Wrapping pills for dates and times. */
export function Chips<T extends string>({ label, hint, value, onChange, options, className }: {
  label: string;
  hint?: ReactNode;
  value: T;
  onChange: (value: T) => void;
  options: { id: T; title: ReactNode }[];
  className?: string;
}) {
  return (
    <fieldset className={className}>
      <legend className="contents"><Label hint={hint}>{label}</Label></legend>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.id)}
              className={cn('min-h-10 rounded-full px-4 py-2 text-[13.5px] font-bold outline-none transition-[background-color,color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-focus',
                on ? 'bg-[#1e1f63] text-white' : 'bg-white text-[#1e1f63] ring-1 ring-[#1e1f63]/[0.14] hover:ring-[#1e1f63]/35')}>
              {o.title}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** One of the landing page's shapes with an icon on it. */
export function ShapeBadge({ kind, color, icon: I, iconClass = 'text-white', className = 'size-12' }: { kind: ShapeKind; color: string; icon?: Icon; iconClass?: string; className?: string }) {
  return (
    <span aria-hidden className={cn('relative grid shrink-0 place-items-center', className)}>
      <Shape kind={kind} className="absolute inset-0 size-full" color={color} />
      {I ? <I className={cn('relative size-[42%]', iconClass)} /> : null}
    </span>
  );
}

/**
 * The navy ticket used for the briefing and the entry pass: a header, a tear line
 * with two notches cut out of the sides, and a body.
 */
export function Ticket({ head, children, className }: { head: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-[28px] bg-[#1e1f63] text-white shadow-[0_24px_48px_-24px_rgb(18_19_58/0.55)]', className)}>
      <Shape kind="star" className="pointer-events-none absolute -bottom-28 -left-24 w-72 opacity-[0.045]" color="#fff" />
      <div className="relative p-5 sm:p-6 short:p-4">{head}</div>
      {children ? (
        <>
          <div aria-hidden className="relative mx-5 border-t-2 border-dashed border-white/15 sm:mx-6">
            <span className="absolute -top-[13px] -right-[34px] size-6 rounded-full bg-canvas sm:-right-[38px]" />
            <span className="absolute -top-[13px] -left-[34px] size-6 rounded-full bg-canvas sm:-left-[38px]" />
          </div>
          <div className="relative p-5 sm:p-6 short:p-4">{children}</div>
        </>
      ) : null}
    </div>
  );
}

/** Sections of an exam as one bar, each part as wide as its share of the time. */
export function TimeStrip({ items, className }: { items: { id: string; label: ReactNode; minutes: number; note?: ReactNode; detail?: ReactNode; icon?: Icon }[]; className?: string }) {
  return (
    <ol className={cn('flex gap-1.5', className)}>
      {items.map((it, i) => (
        // A floor on the weight keeps a short section wide enough for its name on a phone.
        <li key={it.id} className="min-w-0" style={{ flex: `${it.minutes + 40} 1 0` }}>
          <span className={cn('block h-1.5 rounded-full', i === 0 ? 'bg-[#f2b54a]' : 'bg-white/25')} />
          <span className="mt-2.5 flex items-center gap-1.5 text-[13.5px] font-bold">
            {it.icon ? <it.icon className="hidden size-4 shrink-0 text-[#f2b54a] sm:block" /> : null}
            <span className="latin truncate">{it.label}</span>
          </span>
          {it.note ? <span className="mt-0.5 block truncate text-[12px] text-white/75">{it.note}</span> : null}
          {it.detail ? <span className="block truncate text-[12px] text-white/55 max-sm:hidden">{it.detail}</span> : null}
        </li>
      ))}
    </ol>
  );
}

/** A label / value pair in a row of facts. */
export function Stat({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-[12px] text-current/65">{label}</dt>
      <dd className="mt-0.5 truncate text-[15px] font-extrabold">{children}</dd>
    </div>
  );
}
