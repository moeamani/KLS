import * as React from 'react';
import { RiAddLine, RiSubtractLine } from '@remixicon/react';
import { latinDigits } from '@/lib/format';
import { cn } from '@/lib/utils';

const display = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 });

/** Persian, Arabic or Latin digits, with or without separators, → a number. */
const parse = (text: string) => {
  const clean = latinDigits(text).replace(/[٬,\s]/g, '').replace('٫', '.');
  if (clean === '' || clean === '-') return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
};

type NumberInputProps = Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'min' | 'max' | 'step' | 'size' | 'type'> & {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: 'default' | 'sm';
};

/**
 * A number field in the shadcn style: the value in Persian digits with separators,
 * and − / + steppers inside the field. Arrow keys step too. 36px tall (32px at `sm`).
 */
function NumberInput({ value, onChange, min = -Infinity, max = Infinity, step = 1, size = 'default', disabled, className, onBlur, onKeyDown, ...props }: NumberInputProps) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const bump = (dir: 1 | -1) => onChange(clamp(Number(((value ?? 0) + dir * step).toFixed(4))));
  const label = props['aria-label'];

  return (
    <div
      data-slot="number-input"
      data-disabled={disabled || undefined}
      className={cn(
        'flex w-full min-w-0 items-center gap-1 rounded-2lg border border-input bg-card pe-1.5 shadow-field transition-[border-color,box-shadow] duration-150',
        'hover:border-input-hover focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/20',
        'data-[disabled]:cursor-not-allowed data-[disabled]:bg-subtle data-[disabled]:opacity-60',
        size === 'sm' ? 'h-8' : 'h-9',
        className,
      )}
    >
      <input
        {...props}
        type="text"
        inputMode="decimal"
        role="spinbutton"
        aria-valuenow={value}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        disabled={disabled}
        value={draft ?? display.format(value)}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = parse(e.target.value);
          if (n != null && n >= min && n <= max) onChange(n);
        }}
        onBlur={(e) => {
          const n = parse(e.target.value);
          if (n != null) onChange(clamp(n));
          setDraft(null);
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            setDraft(null);
            bump(e.key === 'ArrowUp' ? 1 : -1);
          }
          onKeyDown?.(e);
        }}
        className="h-full min-w-0 flex-1 bg-transparent ps-3 text-body-regular text-card-foreground tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
      />
      {(['-', '+'] as const).map((k) => {
        const dir = k === '+' ? 1 : -1;
        const atEdge = dir === 1 ? value >= max : value <= min;
        const Icon = dir === 1 ? RiAddLine : RiSubtractLine;
        return (
          <button
            key={k}
            type="button"
            tabIndex={-1}
            disabled={disabled || atEdge}
            aria-label={`${dir === 1 ? 'افزایش' : 'کاهش'}${label ? ` ${label}` : ''}`}
            onClick={() => { setDraft(null); bump(dir); }}
            className={cn(
              'grid shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-subtle-strong hover:text-card-foreground disabled:pointer-events-none disabled:opacity-40',
              size === 'sm' ? 'size-5' : 'size-6',
            )}
          >
            <Icon className="size-4" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}

export { NumberInput };
