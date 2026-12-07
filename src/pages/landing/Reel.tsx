import { useEffect, useRef } from 'react';
import { clamp, pinProgress, range } from '@/lib/math';
import { onFrame } from '@/lib/scroll';
import { C, history } from './content';
import type { ShapeKind } from './shapes';
import { Eyebrow, Shape } from './ui';

/**
 * Twenty-five years, as a reel. The section pins and the reel slides sideways
 * with the scroll — rightwards, because the page reads right to left. The
 * frame nearest the focus line is in full colour and size, the rest dim back,
 * and each year drifts against its frame as it passes.
 */

const SECTION_SVH = 360;
/** Focus line, as a fraction of the viewport width (left of centre: the reel arrives from the left). */
const FOCUS = 0.4;

/** Each frame has its own colour field and its own pair of shapes, cropped by the frame's edge. */
const FRAMES: { bg: string; fg: string; mark: string; big: ShapeKind; small: ShapeKind }[] = [
  { bg: C.navy, fg: C.saffron, mark: C.blue, big: 'arch', small: 'circle' },
  { bg: C.saffron, fg: C.navy, mark: C.saffronDeep, big: 'flower', small: 'star' },
  { bg: C.lilac, fg: C.navy, mark: '#a9aee4', big: 'tile', small: 'clover' },
  { bg: C.ink, fg: C.lilac, mark: C.navy, big: 'star', small: 'flower' },
  { bg: C.blue, fg: C.white, mark: C.saffron, big: 'clover', small: 'tile' },
];

export function Reel() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const driftRefs = useRef<HTMLDivElement[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastP = -1;
    let shift = 0;
    return onFrame(() => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const vw = window.innerWidth;
      const k = range(p, 0.04, 0.96);
      // The track's untransformed left edge: its rect minus the shift we wrote last frame.
      const left = track.getBoundingClientRect().left - shift;
      const travel = Math.max(0, vw * 0.06 - left);
      shift = k * travel;
      track.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;

      // Read every rect, then write.
      const rects = cardRefs.current.map((c) => c.getBoundingClientRect());
      let nearest = 0;
      let best = Infinity;
      rects.forEach((r, i) => {
        const off = (r.left + r.width / 2 - vw * FOCUS) / vw;
        const a = clamp(Math.abs(off) * 1.6);
        cardRefs.current[i].style.opacity = String(1 - a * 0.5);
        cardRefs.current[i].style.transform = `scale(${(1 - a * 0.07).toFixed(4)})`;
        driftRefs.current[i].style.transform = `translate3d(${(off * 70).toFixed(1)}px, 0, 0)`;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });
      barRef.current!.style.transform = `scaleX(${k.toFixed(4)})`;
      countRef.current!.textContent = `۰${(nearest + 1).toLocaleString('fa-IR')}`;
    });
  }, []);

  return (
    <section ref={rootRef} id="history" aria-labelledby="history-title" className="relative" style={{ height: `${SECTION_SVH}svh`, background: C.lilacSoft }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-16 md:flex-row md:items-center md:justify-start md:pt-0 short:pt-2">
        <div className="relative z-10 shrink-0 px-4 sm:px-6 md:flex md:w-[34vw] md:flex-col md:justify-center md:self-stretch md:ps-[5vw] md:pe-10 short:hidden" style={{ background: C.lilacSoft }}>
          {/* The reel slides in under this panel; a short fade softens its edge. */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-20 hidden w-20 bg-linear-to-l from-[#eef0fb] to-transparent md:block" />
          <Eyebrow mark="arch">{history.eyebrow}</Eyebrow>
          <h2 id="history-title" className="mt-3 text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.22] font-black text-[#1e1f63]">
            {history.heading}
          </h2>
          <p className="mt-4 max-w-[26rem] text-[15px] leading-8 text-[#4b4d7d] max-md:hidden">{history.body}</p>
          <div className="mt-7 flex items-center gap-4 text-[13px] font-extrabold text-[#4b4d7d] max-md:hidden" aria-hidden>
            <span>
              <span ref={countRef} className="text-[#1e1f63]">۰۱</span> / ۰{history.items.length.toLocaleString('fa-IR')}
            </span>
            <span className="relative h-[3px] w-32 rounded-full bg-[#1e1f63]/15">
              <span ref={barRef} className="absolute inset-0 origin-right rounded-full bg-[#e3961a]" style={{ transform: 'scaleX(0)' }} />
            </span>
          </div>
        </div>

        <ol ref={trackRef} className="mt-7 flex gap-5 ps-4 will-change-transform sm:ps-6 md:mt-0 md:gap-7 md:ps-0 short:mt-0">
          {history.items.map((item, i) => {
            const f = FRAMES[i % FRAMES.length];
            return (
              <li
                key={item.year}
                ref={(el) => {
                  if (el) cardRefs.current[i] = el;
                }}
                className="w-[min(70vw,36svh)] shrink-0 origin-bottom sm:w-[min(44vw,40svh)] md:w-[clamp(16rem,23vw,22rem)] short:w-[34vw]"
              >
                <figure>
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[28px] [container-type:inline-size] short:aspect-[4/3]" style={{ background: f.bg, color: f.fg }}>
                    <Shape kind={f.big} className="absolute -top-[14%] -left-[22%] w-[78%]" color={f.mark} />
                    <Shape kind={f.small} className="absolute top-[30%] -right-[14%] w-[34%] opacity-60" color={f.mark} />
                    <div
                      ref={(el) => {
                        if (el) driftRefs.current[i] = el;
                      }}
                      className="absolute inset-x-0 bottom-[6%] px-[8%] will-change-transform"
                    >
                      <span className="block text-[34cqw] leading-[0.9] font-black tabular">{item.year}</span>
                    </div>
                    <span className="absolute top-4 right-4 rounded-full bg-current/15 px-2.5 py-1 text-[11.5px] font-black">
                      {`۰${(i + 1).toLocaleString('fa-IR')}`}
                    </span>
                  </div>
                  <figcaption className="mt-4">
                    <span className="block text-[17px] font-black text-[#1e1f63] short:text-[14px]">{item.title}</span>
                    <span className="mt-1.5 block text-[14px] leading-7 text-[#4b4d7d] short:hidden">{item.body}</span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
