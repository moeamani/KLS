import { cn } from '@heroui/react';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

// A card-to-card transition: the outgoing content dissolves behind a rising wave of dithered dots
// in KLS colours (royal blue ramp with a few saffron sparks), and the incoming content is revealed
// behind it. The outgoing layer is a frozen copy of the previous markup.
//
// Height never jumps: the live content, the outgoing copy and any `reserve` nodes share one grid
// cell, so the box is always as tall as the tallest of them. Pass every state the box can show as
// `reserve` and its height stays fixed across swaps.
//
// Change `swapKey` to play it. With `appear`, it also plays once on mount (reveal from nothing).
// Respects prefers-reduced-motion (the content swaps instantly).

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const PITCH = 5; // px between dots
const BAND = 64; // px, thickness of the dotted front
const FEATHER = 10; // px, softness of the mask edge

// From the brand tokens: --kl-blue-* and --kl-saffron-*. Ordered back of the wave → crest.
const PALETTE = {
  light: { blues: ['#bec2ec', '#7f83d9', '#4447b8', '#2F3194', '#1e1f63'], sparks: ['#E3961A', '#f2b54a'] },
  dark: { blues: ['#4447b8', '#7f83d9', '#bec2ec', '#e6e8f8', '#ffffff'], sparks: ['#E3961A', '#f9d58e'] },
} as const;

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function DitherSwap({ swapKey, children, className, duration = 1300, appear = false, origin = 'bottom', tone = 'light', reserve }: {
  swapKey: string | number;
  children: ReactNode;
  className?: string;
  duration?: number;
  appear?: boolean;
  /** Where the wave starts. */
  origin?: 'bottom' | 'center' | 'top';
  /** The ground the dots are drawn on. */
  tone?: 'light' | 'dark';
  /** Invisible copies of the other states, so the box keeps the tallest one's height. */
  reserve?: ReactNode[];
}) {
  const box = useRef<HTMLDivElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const ghostEl = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const snapshot = useRef('');
  const lastKey = useRef<string | number | null>(appear ? null : swapKey);
  const [ghost, setGhost] = useState<string | null>(null);
  const [run, setRun] = useState(0);

  // Detect a key change after commit, before paint: keep the previous markup as the ghost.
  useLayoutEffect(() => {
    if (swapKey !== lastKey.current) {
      lastKey.current = swapKey;
      if (!reduceMotion()) {
        // Lock the current height for the whole transition, so nothing below moves.
        if (box.current) box.current.style.minHeight = `${box.current.offsetHeight}px`;
        setGhost(snapshot.current);
        setRun((n) => n + 1);
      }
    }
    if (live.current) snapshot.current = live.current.innerHTML;
  });

  useEffect(() => {
    if (!run) return;
    const el = box.current;
    const cv = canvas.current;
    const liveEl = live.current;
    if (!el || !cv || !liveEl) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const { blues, sparks } = PALETTE[tone];
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.width = `${w}px`;
    cv.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ox = w / 2;
    // a wide, shallow arc (as from a point well below the card) sweeps the full width
    const oy = origin === 'bottom' ? h + w * 0.45 : origin === 'top' ? -w * 0.45 : h / 2;
    const far = Math.max(Math.hypot(ox, oy), Math.hypot(w - ox, oy), Math.hypot(ox, h - oy), Math.hypot(w - ox, h - oy));
    const at = `${ox}px ${oy}px`;
    const t0 = performance.now();
    let frame = 0;

    const setMasks = (r: number) => {
      const reveal = `radial-gradient(circle at ${at}, #000 ${r - FEATHER}px, transparent ${r + FEATHER}px)`;
      const hide = `radial-gradient(circle at ${at}, transparent ${r + BAND * 0.35 - FEATHER}px, #000 ${r + BAND * 0.35 + FEATHER}px)`;
      liveEl.style.maskImage = reveal;
      liveEl.style.webkitMaskImage = reveal;
      if (ghostEl.current) {
        ghostEl.current.style.maskImage = hide;
        ghostEl.current.style.webkitMaskImage = hide;
      }
    };

    const finish = () => {
      liveEl.style.maskImage = '';
      liveEl.style.webkitMaskImage = '';
      el.style.minHeight = '';
    };

    const draw = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const r = -BAND + ease(p) * (far + BAND * 2);
      setMasks(r);
      ctx.clearRect(0, 0, w, h);
      const shimmer = Math.floor(now / 90);
      for (let y = PITCH / 2, iy = 0; y < h; y += PITCH, iy++) {
        for (let x = PITCH / 2, ix = 0; x < w; x += PITCH, ix++) {
          const d = Math.hypot(x - ox, y - oy);
          const t = (d - r) / BAND;
          // a dense band at the front, a sparse shimmer trailing behind it
          let k = t > -1 && t < 1 ? 1 - Math.abs(t) : t <= -1 && t > -2.6 ? (0.28 * (2.6 + t)) / 1.6 : 0;
          if (k <= 0) continue;
          k = k ** 0.8;
          if (k < BAYER[(iy % 4) * 4 + (ix % 4)]) continue;
          // mostly the blue ramp (darker/brighter towards the crest), with rare saffron sparks
          const n = hash(ix, iy + shimmer * 0.37);
          ctx.fillStyle = n < 0.12 * k ? sparks[n < 0.05 ? 1 : 0] : blues[Math.min(blues.length - 1, Math.floor(k * blues.length * 0.85 + n * 1.4))];
          const s = PITCH * (0.45 + 0.4 * k);
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      if (p < 1) frame = requestAnimationFrame(draw);
      else {
        ctx.clearRect(0, 0, w, h);
        finish();
        setGhost(null);
      }
    };
    setMasks(-BAND);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      finish();
    };
  }, [run, duration, origin, tone]);

  return (
    <div ref={box} className={cn('relative isolate grid', className)}>
      {reserve?.map((node, i) => <div key={i} aria-hidden inert className="invisible min-w-0 [grid-area:1/1]">{node}</div>)}
      <div ref={live} className="min-w-0 [grid-area:1/1]">{children}</div>
      {ghost !== null ? (
        <>
          <div ref={ghostEl} aria-hidden inert className="pointer-events-none min-w-0 overflow-hidden [grid-area:1/1]" dangerouslySetInnerHTML={{ __html: ghost }} />
          <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 z-10" />
        </>
      ) : null}
    </div>
  );
}
