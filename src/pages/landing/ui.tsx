import { cn } from '@heroui/react';
import type { CSSProperties, ReactNode } from 'react';
import { C } from './content';
import { shapePath, type ShapeKind } from './shapes';

/** Yekan Bakh draws ASCII digits as Persian ones; runs like "A1", "7.5" or "8:00" keep their Latin digits. */
export function Mixed({ text }: { text: string }) {
  return (
    <>
      {text.split(/([A-Za-z]*\d[\w.:]*)/).map((part, i) =>
        i % 2 ? <span key={i} className="latin">{part}</span> : part,
      )}
    </>
  );
}

/** One of the page's shapes (landing/shapes), flat, in a square box. */
export function Shape({ kind, className, color, style }: { kind: ShapeKind; className?: string; color: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-1 -1 2 2" className={className} style={style} aria-hidden>
      <path d={shapePath(kind)} fill={color} />
    </svg>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8', className)}>{children}</div>;
}

/** Section eyebrow: the section's own small shape in the accent, and a short label. */
export function Eyebrow({ children, light, className, mark = 'star' }: { children: ReactNode; light?: boolean; className?: string; mark?: ShapeKind }) {
  return (
    <p className={cn('flex items-center gap-2 text-[13px] font-extrabold sm:text-[14px]', light ? 'text-white/80' : 'text-[#1e1f63]/75', className)}>
      <Shape kind={mark} className="size-3 shrink-0" color={light ? C.saffron : C.saffronDeep} />
      {children}
    </p>
  );
}

/** Section heading at the house display size. */
export function Display({ children, className, light }: { children: ReactNode; className?: string; light?: boolean }) {
  return (
    <h2 className={cn('mt-3 text-[clamp(2rem,5.4vw,4rem)] leading-[1.18] font-black text-balance', light ? 'text-white' : 'text-[#1e1f63]', className)}>
      {children}
    </h2>
  );
}

/** Pill button with a spring-overshoot hover (the house pop curve). */
export const pill =
  'inline-flex items-center justify-center gap-2 rounded-full font-black outline-none transition-[translate,scale,background-color,color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:scale-x-[1.035] active:scale-y-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current';
