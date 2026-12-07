import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

// The hero's sticker kit. Every sticker is drawn in em units, so one number (its font size,
// in container-width units) scales the whole thing from a phone to a desktop collage.
// Stickers enter with a squash-and-stretch spring (scaleX and scaleY on different springs,
// so they wobble like jelly), lean with the pointer, and spring back when dragged and let go.

export const NAVY = '#1e1f63';
export const INK = '#12133a';
/** Yekan Bakh draws ASCII digits as Persian ones, so Latin numbers (7.5, A1, 08:00) use the Latin stack. */
export const LATIN_FONT = '"IBM Plex Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const NUM: CSSProperties = { fontFamily: LATIN_FONT, direction: 'ltr' };

export interface Palette { bg: string; ink: string; accent: string; paper: string }

/** Readable text colour on a fill: navy on light fills, white on dark ones. */
export function on(fill: string) {
  const h = fill.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.32 ? NAVY : '#ffffff';
}

type Tone = 'paper' | 'ink' | 'accent' | 'bg' | 'saffron' | 'lilac';
const fill = (p: Palette, tone: Tone = 'paper') =>
  tone === 'saffron' ? '#f2b54a' : tone === 'lilac' ? '#bec2ec' : p[tone];

export type StickerKind = 'hex' | 'bubble' | 'chip' | 'burst' | 'squiggle' | 'ring' | 'blocks' | 'band' | 'ladder' | 'card' | 'seal' | 'clock' | 'books' | 'dots';

export interface StickerSpec {
  kind: StickerKind;
  /** Centre, in % of the collage box. */
  x: number;
  y: number;
  /** Font size in cqw (1cqw = 1% of the collage width). */
  size: number;
  rotate?: number;
  /** How far it drifts with the pointer: 0 = fixed, 1 = a lot. */
  depth?: number;
  tone?: Tone;
  text?: string;
  /** Speech-bubble tail side. */
  tail?: 'start' | 'end';
  latin?: boolean;
}

const HEX = 'M50 0 L100 28.75 L100 86.25 L50 115 L0 86.25 L0 28.75Z';

function burstPath(points: number, outer: number, inner: number) {
  const d: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / points - Math.PI / 2;
    d.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${d.join(' L')}Z`;
}
const BURST = burstPath(12, 50, 40);
const SEAL = burstPath(18, 50, 45);

function Body({ s, p }: { s: StickerSpec; p: Palette }) {
  const c = fill(p, s.tone);
  const t = on(c);
  const latin: CSSProperties = s.latin ? { direction: 'ltr', fontFamily: '"Yekan Bakh", system-ui, sans-serif' } : {};
  switch (s.kind) {
    case 'hex':
      return (
        <span className="relative grid place-items-center" style={{ width: '4.6em', height: '5.3em' }}>
          <svg viewBox="0 0 100 115" className="absolute inset-0 size-full drop-shadow-[0_0.3em_0.5em_rgb(18_19_58/0.18)]"><path d={HEX} fill={c} /></svg>
          {s.text ? <span className="relative font-black" style={{ color: t, fontSize: '1.6em', ...latin }}>{s.text}</span> : null}
        </span>
      );
    case 'bubble':
      return (
        <span className="relative block rounded-[1.1em] px-[0.95em] py-[0.55em] font-extrabold whitespace-nowrap shadow-[0_0.35em_0.9em_rgb(18_19_58/0.16)]" style={{ background: c, color: t, ...latin }}>
          {s.text}
          <svg viewBox="0 0 20 16" className="absolute -bottom-[0.6em] h-[0.8em] w-[1em]" style={{ [s.tail === 'end' ? 'right' : 'left']: '1em', transform: s.tail === 'end' ? 'scaleX(-1)' : undefined }}><path d="M0 0 L20 0 L4 16Z" fill={c} /></svg>
        </span>
      );
    case 'chip':
      return <span className="block rounded-full px-[0.9em] py-[0.4em] font-extrabold whitespace-nowrap shadow-[0_0.3em_0.7em_rgb(18_19_58/0.14)]" style={{ background: c, color: t, ...latin }}>{s.text}</span>;
    case 'burst':
      return (
        <span className="relative grid place-items-center" style={{ width: '4.4em', height: '4.4em' }}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full"><path d={BURST} fill={c} /></svg>
          <span className="relative font-black" style={{ color: t, fontSize: '1.5em', ...NUM }}>{s.text}</span>
        </span>
      );
    case 'squiggle':
      return <svg viewBox="0 0 92 24" style={{ width: '6em' }}><path d="M4 18 Q 13 4 22 14 T 40 12 T 58 12 T 76 12 T 88 8" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" /></svg>;
    case 'ring':
      return <svg viewBox="0 0 40 40" style={{ width: '3.4em' }}><circle cx="20" cy="20" r="15" fill="none" stroke={c} strokeWidth="5" /></svg>;
    case 'dots':
      return (
        <span className="grid grid-cols-3 gap-[0.45em]">
          {Array.from({ length: 9 }, (_, i) => <span key={i} className="block size-[0.5em] rounded-full" style={{ background: c }} />)}
        </span>
      );
    case 'blocks':
      return (
        <span className="flex items-end gap-[0.25em]" style={{ direction: 'ltr' }}>
          {(['A', 'B', 'C'] as const).map((l, i) => {
            const bg = [p.paper, p.accent, NAVY][i];
            return (
              <span key={l} className="grid size-[2.6em] place-items-center rounded-[0.45em] font-black shadow-[0_0.3em_0.7em_rgb(18_19_58/0.2)]"
                style={{ background: bg, color: on(bg), fontSize: '1em', transform: `rotate(${[-8, 4, -3][i]}deg) translateY(${[0, -0.5, 0.2][i]}em)` }}>
                <span style={{ fontSize: '1.5em' }}>{l}</span>
              </span>
            );
          })}
        </span>
      );
    case 'band':
      return (
        <span className="relative block rounded-[0.8em] px-[1.1em] pt-[0.7em] pb-[0.8em] shadow-[0_0.5em_1.4em_rgb(0_0_0/0.35)]" style={{ background: p.paper, color: NAVY, ...NUM }}>
          <span className="block text-[0.62em] font-bold tracking-[0.2em] opacity-60">BAND SCORE</span>
          <span className="block text-[3.4em] leading-[1] font-black" style={{ color: '#e3961a' }}>7.5</span>
          <span className="mt-[0.4em] flex gap-[0.3em] text-[0.62em] font-bold">
            {[['L', '8.0'], ['R', '7.5'], ['W', '6.5'], ['S', '7.0']].map(([k, v]) => <span key={k} className="rounded-[0.4em] px-[0.45em] py-[0.15em]" style={{ background: '#eef0fb' }}>{k} {v}</span>)}
          </span>
          <span className="absolute top-1/2 -left-[0.35em] size-[0.7em] -translate-y-1/2 rounded-full" style={{ background: p.bg }} />
          <span className="absolute top-1/2 -right-[0.35em] size-[0.7em] -translate-y-1/2 rounded-full" style={{ background: p.bg }} />
        </span>
      );
    case 'ladder':
      return (
        <span className="flex items-end gap-[0.3em]" style={NUM}>
          {['A1', 'A2', 'B1', 'B2', 'C1'].map((l, i) => (
            <span key={l} className="flex flex-col items-center gap-[0.25em]">
              <span className="text-[0.7em] font-black" style={{ color: p.ink }}>{l}</span>
              <span className="block w-[1.6em] rounded-[0.4em] shadow-[0_0.25em_0.6em_rgb(18_19_58/0.15)]" style={{ height: `${1.4 + i * 1.1}em`, background: i === 3 ? p.accent : i < 3 ? p.paper : NAVY }} />
            </span>
          ))}
        </span>
      );
    case 'card':
      return (
        <span className="block w-[9.5em] rounded-[0.9em] p-[0.9em] shadow-[0_0.5em_1.3em_rgb(18_19_58/0.2)]" style={{ background: p.paper, color: NAVY, ...NUM }}>
          <span className="block text-[0.62em] font-bold tracking-[0.2em] opacity-55">LESSON PLAN</span>
          <span className="mt-[0.2em] block text-[1.05em] font-black">{s.text ?? 'Unit 4 · Travel'}</span>
          {[1, 1, 0].map((done, i) => (
            <span key={i} className="mt-[0.5em] flex items-center gap-[0.45em]">
              <span className="grid size-[0.95em] shrink-0 place-items-center rounded-[0.25em]" style={{ background: done ? p.accent : '#eef0fb' }}>
                {done ? <svg viewBox="0 0 10 10" className="size-[0.6em]"><path d="M2 5 L4.2 7 L8 3" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg> : null}
              </span>
              <span className="block h-[0.38em] rounded-full" style={{ width: `${[5.5, 4.2, 6][i]}em`, background: '#dfe1f6' }} />
            </span>
          ))}
        </span>
      );
    case 'seal':
      return (
        <span className="relative grid place-items-center" style={{ width: '4.6em', height: '4.6em' }}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full"><path d={SEAL} fill={c} /><circle cx="50" cy="50" r="36" fill="none" stroke={t} strokeOpacity=".5" strokeWidth="1.5" strokeDasharray="3 3" /></svg>
          <span className="relative text-center leading-[1.05] font-black" style={{ color: t, direction: 'ltr' }}><span className="block text-[1.25em]">{s.text}</span><span className="block text-[0.5em] tracking-[0.18em] opacity-75">CERTIFIED</span></span>
        </span>
      );
    case 'clock':
      return (
        <span className="flex items-center gap-[0.5em] rounded-full px-[0.85em] py-[0.45em] font-black whitespace-nowrap shadow-[0_0.3em_0.8em_rgb(18_19_58/0.2)]" style={{ background: c, color: t, ...NUM }}>
          <svg viewBox="0 0 20 20" className="size-[1.05em]"><circle cx="10" cy="10" r="8" fill="none" stroke={t} strokeWidth="2.2" /><path d="M10 5.5 V10 L13 12" stroke={t} strokeWidth="2.2" fill="none" strokeLinecap="round" /></svg>
          {s.text}
        </span>
      );
    case 'books':
      return (
        <span className="flex flex-col items-center" style={{ direction: 'ltr' }}>
          {[
            { w: 8.4, c: p.paper, r: -3, label: 'SPEAKING' },
            { w: 9.6, c: '#f2b54a', r: 2, label: 'GRAMMAR' },
            { w: 9, c: NAVY, r: -1, label: 'VOCABULARY' },
          ].map((b, i) => (
            <span key={i} className="-mt-[0.15em] flex h-[1.7em] items-center justify-between rounded-[0.35em] px-[0.7em] shadow-[0_0.3em_0.6em_rgb(0_0_0/0.18)]" style={{ width: `${b.w}em`, background: b.c, color: on(b.c), transform: `rotate(${b.r}deg)` }}>
              <span className="text-[0.55em] font-black tracking-[0.18em]">{b.label}</span>
              <span className="h-[1.7em] w-[0.5em] opacity-40" style={{ background: on(b.c) === NAVY ? NAVY : '#fff' }} />
            </span>
          ))}
        </span>
      );
  }
}

/** One sticker: pointer drift on the outside, jelly spring and drag on the inside. */
export function Sticker({ s, p, i, mx, my, draggable }: { s: StickerSpec; p: Palette; i: number; mx: MotionValue<number>; my: MotionValue<number>; draggable: boolean }) {
  const reduce = useReducedMotion();
  const depth = s.depth ?? 0.5;
  const x = useSpring(useTransform(mx, (v) => v * depth * -46), { stiffness: 140, damping: 11 });
  const y = useSpring(useTransform(my, (v) => v * depth * -34), { stiffness: 140, damping: 11 });
  const delay = reduce ? 0 : 0.08 + i * 0.06;
  const rot = s.rotate ?? 0;
  const jelly = (stiffness: number, damping: number) => (reduce ? { duration: 0 } : { type: 'spring' as const, stiffness, damping, delay });
  return (
    <motion.div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${s.x}%`, top: `${s.y}%`, x, y, fontSize: `${s.size}cqw`, zIndex: i === 0 ? 1 : 2 + i }}>
      <motion.div
        className={draggable ? 'cursor-grab touch-none active:cursor-grabbing' : undefined}
        initial={{ scaleX: 0.15, scaleY: 0.15, rotate: rot - 35, opacity: 0 }}
        animate={{ scaleX: 1, scaleY: 1, rotate: rot, opacity: 1 }}
        exit={{ scaleX: 1.35, scaleY: 0, opacity: 0, transition: { duration: 0.22, ease: [0.5, 0, 0.75, 0] } }}
        transition={{ scaleX: jelly(420, 9), scaleY: jelly(260, 7), rotate: jelly(180, 9), opacity: { duration: 0.15, delay } }}
        whileHover={reduce ? undefined : { scaleX: 1.08, scaleY: 0.93, transition: { type: 'spring', stiffness: 500, damping: 9 } }}
        whileTap={reduce ? undefined : { scaleX: 0.9, scaleY: 1.12, transition: { type: 'spring', stiffness: 600, damping: 10 } }}
        drag={draggable}
        dragSnapToOrigin
        dragElastic={0.45}
        dragTransition={{ bounceStiffness: 420, bounceDamping: 9 }}
        whileDrag={{ scale: 1.12, rotate: rot + 6, zIndex: 50 }}
        aria-hidden
      >
        <Body s={s} p={p} />
      </motion.div>
    </motion.div>
  );
}

export function StickerBox({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className} style={{ containerType: 'inline-size' }}>{children}</div>;
}
