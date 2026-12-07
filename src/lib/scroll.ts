import Lenis from 'lenis';

/**
 * One rAF loop for the landing page. Lenis advances first, then every
 * scroll-driven component reads its own rect and writes styles directly —
 * nothing here goes through React state, so scrolling never re-renders.
 *
 * The app runs a hash router, so in-page links scroll to an element and
 * never write to `location.hash` (that would be read as a route).
 */

type Tick = (time: number, dt: number) => void;

const subscribers = new Set<Tick>();
let lenis: Lenis | null = null;
let reduced = false;

/** Height of the floating header, so a section lands below it, not under it. */
const HEADER_OFFSET = 84;

export function startScroll(reducedMotion: boolean): () => void {
  reduced = reducedMotion;
  if (!reducedMotion) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  }

  let raf = 0;
  let last = 0;
  const loop = (time: number) => {
    const dt = last ? Math.min(0.1, (time - last) / 1000) : 1 / 60;
    last = time;
    lenis?.raf(time);
    subscribers.forEach((fn) => fn(time, dt));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn: Tick): () => void {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

export const isReduced = () => reduced;

/** Scroll speed in px per frame, signed (down is positive). 0 without Lenis. */
export const scrollVelocity = () => lenis?.velocity ?? 0;

/** While an overlay (the mobile menu) is open, the page underneath must not scroll. */
export function pauseScroll(paused: boolean) {
  if (!lenis) return;
  if (paused) lenis.stop();
  else lenis.start();
}

/** Glides to a page offset in px. */
export function scrollToY(y: number, duration = 1.6) {
  // force: a link pressed as an overlay closes must still scroll, even if Lenis hasn't restarted yet.
  if (lenis) lenis.scrollTo(y, { duration, force: true });
  else window.scrollTo({ top: y });
}

/** Glides to an element by id (`'ielts'`), or to the top for `'top'`. */
export function scrollToId(id: string) {
  if (id === 'top') {
    scrollToY(0);
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
  scrollToY(Math.max(0, y));
}
