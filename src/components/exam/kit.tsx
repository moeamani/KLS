import type { ComponentType, ReactNode, SVGProps } from 'react';
import { RadioGroup } from '@/components/base/radio/radio';
import { RadioCard } from '@/components/base/radio/radio-card';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { cx } from '@/utils/cx';

export type Icon = ComponentType<SVGProps<SVGSVGElement>>;
const WIDTH = { sm: 'max-w-[624px]', md: 'max-w-[864px]', lg: 'max-w-[1184px]' } as const;
export type Width = keyof typeof WIDTH;

export function Screen({ children, bar, width = 'md', className }: { children: ReactNode; bar?: ReactNode; width?: Width; className?: string }) {
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col short:min-h-dvh">
      <div className={cx('mx-auto w-full flex-1 px-4 pt-6 pb-10 sm:px-6 sm:pt-9 short:py-4', WIDTH[width], className)}>{children}</div>
      {bar && <ActionBar width={width}>{bar}</ActionBar>}
    </div>
  );
}

export function ActionBar({ children, width = 'md' }: { children: ReactNode; width?: Width }) {
  return (
    <div className="no-print sticky bottom-0 z-20 border-t border-separator-border bg-background-primary-default pb-[env(safe-area-inset-bottom)]">
      <div className={cx('mx-auto flex w-full items-center gap-3 px-4 py-3 sm:px-6 short:py-2', WIDTH[width])}>{children}</div>
    </div>
  );
}

export function Title({ eyebrow, title, sub, className }: { eyebrow?: ReactNode; title: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <header className={cx('grid gap-1.5', className)}>
      {eyebrow && <p className="text-body-2-medium text-text-secondary">{eyebrow}</p>}
      <h1 className="text-title-1-semibold text-text-primary sm:text-display-4-semibold short:text-title-2-semibold">{title}</h1>
      {sub && <p className="max-w-2xl text-body-regular text-text-secondary short:hidden">{sub}</p>}
    </header>
  );
}

export function Panel({ children, className, pad = true, as: Tag = 'section' }: { children: ReactNode; className?: string; pad?: boolean; as?: 'section' | 'div' | 'article' }) {
  return <Tag className={cx('rounded-3xl border border-border-button-default bg-background-primary-default', pad && 'p-4 sm:p-6', className)}>{children}</Tag>;
}

export function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-1">
      <span className="text-body-semibold text-text-primary">{children}</span>
      {hint && <span className="text-caption-1-medium text-text-secondary">{hint}</span>}
    </div>
  );
}

type Choice<T extends string> = { id: T; label: ReactNode };
type ChoiceProps<T extends string> = {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: Choice<T>[];
  className?: string;
  hideLabel?: boolean;
};

export function Segmented<T extends string>({ label, value, onChange, options, className, hideLabel }: ChoiceProps<T>) {
  return (
    <div className={cx('grid gap-2', className)}>
      {!hideLabel && <Label>{label}</Label>}
      <SegmentedControl className="w-full flex-wrap" aria-label={label} selectedKeys={[value]} onSelectionChange={(keys) => {
        const option = options.find((item) => keys.has(item.id));
        if (option) onChange(option.id);
      }}>
        {options.map((option) => <SegmentedControlItem key={option.id} id={option.id} className="flex-1">{option.label}</SegmentedControlItem>)}
      </SegmentedControl>
    </div>
  );
}

interface OptionItem<T extends string> {
  id: T;
  title: ReactNode;
  sub?: ReactNode;
  side?: ReactNode;
  icon?: Icon;
}

export function Options<T extends string>({ label, value, onChange, options, cols = 1, className }: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: OptionItem<T>[];
  cols?: 1 | 2 | 4;
  className?: string;
}) {
  return (
    <div className={cx('grid content-start gap-2', className)}>
      <Label>{label}</Label>
      <RadioGroup className={cx('grid gap-2', cols === 2 && 'sm:grid-cols-2', cols === 4 && 'grid-cols-2 md:grid-cols-4')}
        aria-label={label} value={value} onChange={(id) => {
          const option = options.find((item) => item.id === id);
          if (option) onChange(option.id);
        }}>
        {options.map(({ id, title, sub, side, icon: IconComponent }) => (
          <RadioCard key={id} value={id}
            title={<span className="flex items-center gap-2">{IconComponent && <IconComponent className="size-4 shrink-0 text-accent-600" aria-hidden />}{title}</span>}
            description={sub || side ? <span className="block whitespace-normal">{sub}{side && <span className="block text-caption-1-semibold text-text-primary">{side}</span>}</span> : undefined}
            className="min-w-0 rounded-2xl px-3 data-[selected]:border-accent-500 data-[selected]:bg-accent-50 [&_.truncate]:whitespace-normal" />
        ))}
      </RadioGroup>
    </div>
  );
}

export function Chips<T extends string>({ label, hint, value, onChange, options, className }: {
  label: string;
  hint?: ReactNode;
  value: T;
  onChange: (value: T) => void;
  options: { id: T; title: ReactNode }[];
  className?: string;
}) {
  return (
    <div className={cx('grid gap-2', className)}>
      <Label hint={hint}>{label}</Label>
      <RadioGroup aria-label={label} value={value} className="flex flex-row flex-wrap gap-2" onChange={(id) => {
        const option = options.find((item) => item.id === id);
        if (option) onChange(option.id);
      }}>
        {options.map((option) => <RadioCard key={option.id} value={option.id} title={option.title}
          className="w-auto gap-2 rounded-xl px-2.5 py-1.5 data-[selected]:border-accent-500 data-[selected]:bg-accent-50" />)}
      </RadioGroup>
    </div>
  );
}

export function ExamIcon({ icon: I, className }: { icon: Icon; className?: string }) {
  return <span className={cx('inline-grid size-10 shrink-0 place-items-center rounded-xl bg-accent-100 text-accent-700', className)} aria-hidden><I className="size-5" /></span>;
}

export function Ticket({ head, children, className }: { head: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <Panel className={cx('overflow-hidden', className)} pad={false}>
      <div className="bg-accent-50 p-4 sm:p-6 short:p-3">{head}</div>
      {children && <div className="border-t border-separator-border p-4 sm:p-6 short:p-3">{children}</div>}
    </Panel>
  );
}

export function TimeStrip({ items }: { items: { id: string; label: ReactNode; note?: ReactNode; detail?: ReactNode; icon?: Icon }[] }) {
  return (
    <ol className="grid grid-flow-col auto-cols-fr gap-2">
      {items.map(({ id, label, note, detail, icon: IconComponent }) => (
        <li key={id} className="grid min-w-0 gap-1 rounded-xl border border-separator-border p-2.5 sm:p-3">
          <span className="latin flex items-center gap-1 truncate text-body-2-semibold">{IconComponent && <IconComponent className="hidden size-4 shrink-0 text-accent-600 sm:block" />}<span className="truncate">{label}</span></span>
          {note && <span className="text-caption-1-medium text-text-secondary">{note}</span>}
          {detail && <span className="text-caption-1-regular text-text-secondary max-sm:hidden">{detail}</span>}
        </li>
      ))}
    </ol>
  );
}

export function Stat({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx('grid min-w-0 gap-0.5', className)}>
      <dt className="text-caption-1-medium text-text-secondary">{label}</dt>
      <dd className="text-body-semibold text-text-primary">{children}</dd>
    </div>
  );
}
