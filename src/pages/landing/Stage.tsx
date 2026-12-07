import { ArrowDown, ArrowLeft } from '@gravity-ui/icons';
import { cn } from '@heroui/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { easeOutCubic, lerp, pinProgress, range, smoothstep, Spring, stretch } from '@/lib/math';
import { isReduced, onFrame, scrollToY, scrollVelocity } from '@/lib/scroll';
import { C, hero, SIDES, type Side } from './content';
import { HexWindow, SCENES, sceneLine, type Piece } from './scenes';
import { Mixed, pill } from './ui';

/**
 * The hero. Six sides of the school, each a full-screen slide in its own KLS
 * colour, stacked and pinned. One scroll range runs them:
 *
 *   0.00 – 0.90  the sides in turn. Each one holds; then the next bursts out of
 *                the current side's hexagon window as a growing hexagon of its
 *                own colour, while the old window zooms past the camera and its
 *                pieces fly outwards. The new side's pieces spring up into place.
 *   0.90 – 1.00  the stage lifts away as a card onto the cream page below.
 *
 * Every moving part chases its scroll target through a spring (lib/math), so
 * it lags, overshoots and settles, and stretches along its motion by its own
 * speed plus the speed of the scroll.
 */

const STAGE_SVH = 620;
const N = SIDES.length;
/** Side units: side k holds around u = k; transitions sit between the holds. */
const U0 = -0.4;
const U1 = N - 1 + 0.4;
const SIDES_END = 0.9;
const toU = (p: number) => lerp(U0, U1, range(p, 0, SIDES_END));
const fromU = (u: number) => ((u - U0) / (U1 - U0)) * SIDES_END;
/** Progress of the change from side k to side k + 1. */
const trans = (u: number, k: number) => smoothstep(range(u, k + 0.35, k + 0.85));

const PIECES: Piece[][] = SIDES.map((s) => SCENES[s.id]());

function hexClip(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((-90 + 60 * i) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)}px ${(cy + r * Math.sin(a)).toFixed(1)}px`);
  }
  return `polygon(${pts.join(',')})`;
}

interface Rig {
  el: HTMLElement;
  anchor: HTMLElement;
  win: HTMLElement;
  text: HTMLElement;
  pill: HTMLElement;
  word: HTMLElement;
  ghost: HTMLElement;
  pieces: { el: HTMLElement; spec: Piece; x: Spring; y: Spring; s: Spring; phase: number }[];
  sWin: Spring;
  sText: Spring;
  sPill: Spring;
  sWord: Spring;
  sGhost: Spring;
  shown: boolean;
}

export function Stage({ onFollow }: { onFollow: (to: string) => void }) {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<HTMLSpanElement[]>([]);
  const cueRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  // The longest words («مدرسان آینده») would run off a phone: shrink a pill to its column.
  useLayoutEffect(() => {
    const root = rootRef.current!;
    const fit = () => {
      root.querySelectorAll<HTMLElement>('[data-slide]').forEach((slide) => {
        const pillEl = slide.querySelector<HTMLElement>('[data-pill]')!;
        const col = slide.querySelector<HTMLElement>('[data-text]')!;
        pillEl.style.fontSize = '';
        const w = pillEl.offsetWidth;
        if (w > col.clientWidth) pillEl.style.fontSize = `${(col.clientWidth / w).toFixed(3)}em`;
      });
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  // Local time in Kermanshah: a quiet live readout.
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Tehran' });
    const tick = () => {
      if (clockRef.current) clockRef.current.textContent = fmt.format(new Date());
    };
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const root = rootRef.current!;
    const pin = pinRef.current!;
    const rigs: Rig[] = [...root.querySelectorAll<HTMLElement>('[data-slide]')].map((el, k) => ({
      el,
      anchor: el.querySelector<HTMLElement>('[data-anchor]')!,
      win: el.querySelector<HTMLElement>('[data-win]')!,
      text: el.querySelector<HTMLElement>('[data-text]')!,
      pill: el.querySelector<HTMLElement>('[data-pill]')!,
      word: el.querySelector<HTMLElement>('[data-word]')!,
      ghost: el.querySelector<HTMLElement>('[data-ghost]')!,
      // Every spring starts in the "not yet arrived" state, so the first side springs in on load.
      pieces: [...el.querySelectorAll<HTMLElement>('[data-piece]')].map((pe, i) => {
        const spec = PIECES[k][i];
        return {
          el: pe, spec, phase: i * 1.7 + k,
          x: new Spring(0, 150, 13),
          y: new Spring(0, 165 - spec.depth * 22, 11 + spec.depth),
          s: new Spring(0.3, 230, 13),
        };
      }),
      sWin: new Spring(0.3, 150, 12),
      sText: new Spring(60, 120, 16),
      sPill: new Spring(0.15, 240, 10),
      sWord: new Spring(1.15, 210, 13),
      sGhost: new Spring(200, 90, 15),
      shown: k === 0,
    }));

    // Pointer parallax on fine pointers only.
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onMove = (e: PointerEvent) => {
      ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (fine.matches) window.addEventListener('pointermove', onMove, { passive: true });

    let current = 0;
    let ready = false;

    const off = onFrame((time, dt) => {
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      const reduced = isReduced();
      const vw = window.innerWidth;
      const t = time / 1000;

      const u = toU(p);
      const T = Array.from({ length: N - 1 }, (_, k) => trans(u, k));
      const now = T.reduce((n, x) => n + (x >= 0.5 ? 1 : 0), 0);
      if (now !== current) {
        current = now;
        setActive(now);
      }

      ptr.x += (ptr.tx - ptr.x) * 0.06;
      ptr.y += (ptr.ty - ptr.y) * 0.06;
      const scrollKick = reduced ? 0 : Math.min(0.22, Math.abs(scrollVelocity()) * 0.0045);

      rigs.forEach((r, k) => {
        const enter = k === 0 ? 1 : T[k - 1];
        const leave = k < N - 1 ? T[k] : 0;
        const visible = enter > 0.001 && leave < 0.999;
        if (!visible) {
          if (r.shown) {
            r.el.style.visibility = 'hidden';
            r.shown = false;
          }
          return;
        }
        if (!r.shown) {
          r.el.style.visibility = 'visible';
          r.shown = true;
        }

        const slideRect = r.el.getBoundingClientRect();
        const a = r.anchor.getBoundingClientRect();
        const box = a.width || 1;
        // The hidden scene on short screens has no box; reveal from the text instead.
        const cx = box > 1 ? a.left - slideRect.left + a.width / 2 : slideRect.width * 0.5;
        const cy = box > 1 ? a.top - slideRect.top + a.height / 2 : slideRect.height * 0.5;

        if (k > 0) {
          if (enter >= 0.999) r.el.style.clipPath = 'none';
          else {
            const w = slideRect.width;
            const h = slideRect.height;
            // Circumradius that still covers the farthest corner with the hexagon's flat sides.
            const R = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) / 0.866 + 12;
            r.el.style.clipPath = hexClip(cx, cy, enter * enter * R);
          }
        }

        const step = (s: Spring, target: number) => (reduced ? s.snap(target) : s.step(target, dt));

        const win = step(r.sWin, lerp(0.3, 1, enter) * (1 + 1.7 * leave * leave));
        r.win.style.transform = `scale(${win.toFixed(4)})`;

        const ty = step(r.sText, (1 - enter) * 0.08 * vh - leave * 0.06 * vh);
        r.text.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;

        const ps = step(r.sPill, lerp(0.15, 1, enter));
        r.pill.style.transform = `scaleX(${ps.toFixed(4)})`;
        const wy = step(r.sWord, (1 - enter) * 1.15);
        const [wsx, wsy] = reduced ? [1, 1] : stretch(r.sWord.velocity, 0.055, 0.32);
        r.word.style.transform = `translate3d(0, ${(wy * 100).toFixed(2)}%, 0) scale(${wsx.toFixed(4)}, ${wsy.toFixed(4)})`;

        const gx = step(r.sGhost, (1 - enter) * 0.2 * vw - leave * 0.12 * vw);
        r.ghost.style.transform = `translate3d(${gx.toFixed(1)}px, 0, 0)`;

        for (const pc of r.pieces) {
          const { spec } = pc;
          const ox = ((spec.x - 50) / 100) * box;
          const oy = ((spec.y - 50) / 100) * box;
          const fly = leave * 1.5 * spec.depth;
          const bob = reduced ? 0 : Math.sin(t * 1.3 + pc.phase) * 0.006 * box * spec.depth;
          const x = step(pc.x, ox * fly + ptr.x * spec.depth * 0.018 * box);
          const y = step(pc.y, (1 - enter) * 0.55 * box * spec.depth + oy * fly + ptr.y * spec.depth * 0.018 * box + bob);
          const sc = step(pc.s, lerp(0.3, 1, enter) * (1 + 0.45 * leave));
          let sx = 1;
          let sy = 1;
          if (!reduced) {
            const own = Math.min(0.28, Math.abs(pc.y.velocity) * 0.00011);
            const kick = Math.min(0.3, own + scrollKick * spec.depth * 0.5);
            sx = 1 - kick * 0.55;
            sy = 1 + kick;
          }
          pc.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(sc * sx).toFixed(4)}, ${(sc * sy).toFixed(4)})`;
        }
      });

      // Index bars: each fills while its side is on screen.
      barRefs.current.forEach((bar, k) => {
        const f = k === N - 1 ? range(u, k - 0.4, k + 0.4) : range(u, k - 0.4, k + 0.6);
        bar.style.transform = `scaleX(${f.toFixed(4)})`;
      });

      cueRef.current!.style.opacity = String(1 - range(p, 0, 0.03));

      // Exit: the stage lifts off as a card.
      const exit = easeOutCubic(range(p, SIDES_END + 0.02, 1));
      pin.style.transform = exit > 0 ? `translate3d(0, ${(-exit * 3).toFixed(3)}vh, 0) scale(${(1 - exit * 0.08).toFixed(4)})` : '';
      pin.style.borderRadius = exit > 0 ? `${(exit * 44).toFixed(1)}px` : '';

      if (!ready) {
        ready = true;
        root.dataset.ready = '';
      }
    });

    return () => {
      off();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const goSide = (k: number) => {
    const root = rootRef.current!;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const span = root.offsetHeight - window.innerHeight;
    scrollToY(k === 0 ? top : top + fromU(k) * span, 1.4);
  };

  const ink = SIDES[active].ink;

  return (
    <section ref={rootRef} id="top" aria-labelledby="hero-title" className="kls-stage relative" style={{ height: `${STAGE_SVH}svh`, background: C.cream }}>
      <h1 id="hero-title" className="sr-only">{hero.label}</h1>
      <div ref={pinRef} className="sticky top-0 h-[100svh] overflow-hidden will-change-transform" style={{ background: SIDES[0].bg }}>
        {SIDES.map((s, k) => (
          <Slide key={s.id} side={s} k={k} active={k === active} onFollow={onFollow} />
        ))}

        {/* Readouts: local time in Kermanshah, and the scroll cue. */}
        <div className="pointer-events-none absolute top-[88px] left-4 z-20 hidden text-[12.5px] font-bold transition-colors duration-500 sm:left-6 md:block lg:left-8 short:hidden" style={{ color: ink }}>
          <span className="opacity-60">کرمانشاه، ساعت </span>
          <span ref={clockRef} className="tabular" />
        </div>
        <div ref={cueRef} aria-hidden className="pointer-events-none absolute bottom-[78px] left-4 z-20 hidden items-center gap-1.5 text-[12.5px] font-bold transition-colors duration-500 sm:left-6 md:flex lg:left-8 short:hidden" style={{ color: ink }}>
          <ArrowDown className="size-3.5 animate-bounce motion-reduce:animate-none" />
          {hero.cue}
        </div>

        {/* The side index: which side is on screen, and a shortcut to each. */}
        <nav aria-label={hero.index} className="absolute inset-x-0 bottom-0 z-20 transition-colors duration-500" style={{ color: ink }}>
          <ol className="mx-auto grid max-w-[1320px] 2xl:max-w-[1560px] grid-cols-6 gap-2 px-4 pb-4 sm:gap-4 sm:px-6 sm:pb-6 lg:px-8 short:pb-2">
            {SIDES.map((s, k) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => goSide(k)}
                  aria-current={k === active ? 'step' : undefined}
                  aria-label={s.short}
                  className="block w-full rounded-md py-2 text-start outline-none focus-visible:outline-2 focus-visible:outline-current"
                >
                  <span className="flex items-baseline gap-1.5 text-[12.5px] font-black sm:text-[13.5px]">
                    <span className="tabular opacity-55">{`۰${(k + 1).toLocaleString('fa-IR')}`}</span>
                    <span className={cn('truncate max-sm:hidden', k !== active && 'opacity-60')}>{s.short}</span>
                  </span>
                  <span className="mt-2 block h-[3px] overflow-hidden rounded-full bg-current/20">
                    <span
                      ref={(el) => {
                        if (el) barRefs.current[k] = el;
                      }}
                      className="block h-full origin-right rounded-full bg-current"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}

function Slide({ side, k, active, onFollow }: { side: Side; k: number; active: boolean; onFollow: (to: string) => void }) {
  const line = sceneLine(side.id);
  return (
    <div
      data-slide
      aria-hidden={!active || undefined}
      inert={!active}
      className="absolute inset-0 overflow-hidden"
      style={{ background: side.bg, color: side.ink, visibility: k === 0 ? 'visible' : 'hidden', clipPath: k === 0 ? undefined : 'polygon(0 0, 0 0, 0 0)' }}
    >
      {/* Outlined Latin word, far behind everything. */}
      <div
        data-ghost
        aria-hidden
        dir="ltr"
        className="latin pointer-events-none absolute bottom-[-0.14em] left-0 text-[min(30vw,30svh)] leading-none font-bold whitespace-nowrap opacity-10 select-none will-change-transform md:text-[min(22vw,40svh)] md:opacity-[0.17]"
        style={{ color: 'transparent', WebkitTextStroke: `2px ${side.ink}` }}
      >
        {side.ghost}
      </div>

      <div className="relative mx-auto grid h-full max-w-[1320px] 2xl:max-w-[1560px] grid-rows-[auto_minmax(0,1fr)] gap-3 px-4 pt-[92px] pb-[78px] sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:grid-rows-1 md:items-center md:gap-10 md:pt-24 md:pb-28 lg:px-8 short:grid-rows-1 short:pt-[72px] short:pb-[60px]">
        <div data-text className="min-w-0 will-change-transform">
          <p className="text-[12.5px] font-extrabold opacity-75 sm:text-[14px]">
            <Mixed text={side.meta} />
          </p>
          <div aria-hidden className="mt-2 text-[clamp(2.4rem,11.2vw,3.6rem)] leading-[1.14] font-black md:mt-3 md:text-[clamp(3.25rem,min(6.4vw,11.5svh),7.25rem)] short:text-[clamp(1.9rem,8.5svh,2.6rem)]">
            <span className="block">{hero.line}</span>
            <span data-pill className="mt-[0.06em] inline-block origin-right overflow-hidden rounded-[0.28em] px-[0.28em] pb-[0.04em] align-top will-change-transform" style={{ background: side.ink, color: side.bg }}>
              <span data-word className="inline-block whitespace-nowrap will-change-transform">{side.word}</span>
            </span>
          </div>
          <p className="mt-4 max-w-[34rem] text-[15px] leading-7 opacity-85 sm:text-[17px] sm:leading-8 md:mt-6 short:hidden">
            {side.text}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5 md:mt-8 short:mt-3">
            <button type="button" onClick={() => onFollow(side.to)} className={cn(pill, 'h-12 px-6 text-[15px] sm:h-14 sm:px-7 sm:text-[16px] short:h-11')} style={{ background: side.ink, color: side.bg }}>
              {side.cta}
              <ArrowLeft className="size-4" />
            </button>
            <button type="button" onClick={() => onFollow('/exam?type=placement')} className={cn(pill, 'h-12 px-5 text-[15px] sm:h-14 sm:px-6 sm:text-[16px] short:h-11')} style={{ boxShadow: `inset 0 0 0 2px ${side.ink}` }}>
              {hero.placement}
            </button>
          </div>
        </div>

        <div className="relative min-h-0 self-stretch [container-type:size] short:hidden">
          <div data-anchor className="absolute top-1/2 left-1/2 size-[100cqmin] -translate-x-1/2 -translate-y-1/2">
            <div data-win className="absolute inset-0 will-change-transform">
              <HexWindow id={side.id} fill={side.window} line={line} />
            </div>
            <div className="absolute inset-0 [container-type:size]">
              {PIECES[k].map((pc, i) => (
                <div key={i} data-piece={i} className="absolute size-0 will-change-transform" style={{ left: `${pc.x}%`, top: `${pc.y}%` }}>
                  <div className="absolute top-0 left-0 w-max -translate-x-1/2 -translate-y-1/2" style={{ rotate: `${pc.rot}deg` }}>
                    {pc.node}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

