import { useEffect, useRef, useState } from 'react';
import { clamp, easeOutCubic, pinProgress, range, Spring } from '@/lib/math';
import { isReduced, onFrame } from '@/lib/scroll';
import { C, path } from './content';
import { Eyebrow } from './ui';

/**
 * A1 → C1, drawn as you scroll. The section pins while the four legs between
 * the five CEFR levels ink themselves one after another; a hexagon rider rides
 * the leg being drawn on springs, so it lags into each bend and stretches along
 * its own direction of travel. Each level's node pops when the line reaches it.
 * Landscape and portrait screens get their own route.
 */

const SECTION_SVH = 400;
const WINDOW = [0.06, 0.92] as const;

interface Route {
  view: string;
  nodes: [number, number][];
  legs: string[];
  r: number;
  label: number;
}

const WIDE: Route = {
  view: '0 0 1200 560',
  nodes: [[1090, 400], [840, 190], [600, 370], [360, 170], [120, 330]],
  legs: [
    'M1090 400 C 990 400, 950 190, 840 190',
    'M840 190 C 730 190, 710 370, 600 370',
    'M600 370 C 490 370, 470 170, 360 170',
    'M360 170 C 250 170, 230 330, 120 330',
  ],
  r: 40,
  label: 78,
};

const TALL: Route = {
  view: '0 0 400 640',
  nodes: [[300, 64], [104, 188], [296, 318], [104, 448], [292, 576]],
  legs: [
    'M300 64 C 300 140, 104 110, 104 188',
    'M104 188 C 104 266, 296 240, 296 318',
    'M296 318 C 296 396, 104 370, 104 448',
    'M104 448 C 104 526, 292 500, 292 576',
  ],
  r: 34,
  label: 0,
};

const HEX = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + 60 * i) * Math.PI) / 180;
    return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');

function RouteSvg({ route, className }: { route: Route; className: string }) {
  return (
    <svg data-route viewBox={route.view} className={className} role="img" aria-label="مسیر سطح‌ها از A1 تا C1، در چهار گام.">
      {/* Ghost of the whole route, then the inked legs over it. */}
      {route.legs.map((d, i) => (
        <path key={`g${i}`} d={d} fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
      ))}
      {route.legs.map((d, i) => (
        <path key={i} data-leg d={d} pathLength={1} fill="none" stroke={C.saffron} strokeWidth="6" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset="1" />
      ))}
      {route.nodes.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g data-node>
            <polygon points={HEX(route.r)} fill={C.blue} stroke="#fff" strokeOpacity="0.35" strokeWidth="2" data-node-fill />
            <text textAnchor="middle" dominantBaseline="central" className="latin" fontSize={route.r * 0.62} fontWeight="700" fill="#fff" data-node-text>
              {path.levels[i].code}
            </text>
          </g>
          {route.label ? (
            <text y={route.label} textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff" fillOpacity="0.7">
              {path.levels[i].name}
            </text>
          ) : null}
        </g>
      ))}
      <g data-rider transform={`translate(${route.nodes[0][0]} ${route.nodes[0][1]})`}>
        <g data-rider-body>
          <polygon points={HEX(16)} fill={C.saffron} opacity="0.3" />
          <polygon points={HEX(9)} fill={C.cream} stroke={C.navy} strokeWidth="2.5" />
        </g>
      </g>
    </svg>
  );
}

export function Path() {
  const rootRef = useRef<HTMLElement>(null);
  const codeRef = useRef<HTMLSpanElement>(null);
  const [level, setLevel] = useState(0);

  useEffect(() => {
    const root = rootRef.current!;
    const routes = [...root.querySelectorAll<SVGSVGElement>('[data-route]')].map((svg) => ({
      svg,
      legs: [...svg.querySelectorAll<SVGPathElement>('[data-leg]')],
      nodes: [...svg.querySelectorAll<SVGGElement>('[data-node]')].map((g) => ({
        g,
        fill: g.querySelector<SVGPolygonElement>('[data-node-fill]')!,
        text: g.querySelector<SVGTextElement>('[data-node-text]')!,
        s: new Spring(0.8, 260, 11),
        lit: false,
      })),
      rider: svg.querySelector<SVGGElement>('[data-rider]')!,
      body: svg.querySelector<SVGGElement>('[data-rider-body]')!,
      rx: new Spring(0, 140, 14),
      ry: new Spring(0, 140, 14),
      placed: false,
    }));

    let current = 0;
    return onFrame((_, dt) => {
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      const reduced = isReduced();
      const u = range(p, ...WINDOW) * 4;
      const lv = clamp(Math.floor(u + 0.001), 0, 4);
      if (lv !== current) {
        current = lv;
        setLevel(lv);
        codeRef.current!.textContent = path.levels[lv].code;
      }

      for (const r of routes) {
        if (r.svg.getBoundingClientRect().width === 0) continue; // the other orientation's route
        const s = clamp(Math.floor(u), 0, 3);
        let px = 0;
        let py = 0;
        r.legs.forEach((leg, i) => {
          const k = easeOutCubic(clamp(u - i));
          leg.style.strokeDashoffset = String(1 - k);
          if (i === s) {
            const pt = leg.getPointAtLength(leg.getTotalLength() * k);
            px = pt.x;
            py = pt.y;
          }
        });
        r.nodes.forEach((n, i) => {
          const lit = u >= i - 0.001;
          if (lit !== n.lit) {
            n.lit = lit;
            n.fill.setAttribute('fill', lit ? C.saffron : C.blue);
            n.text.setAttribute('fill', lit ? C.navy : '#fff');
          }
          const sc = reduced ? n.s.snap(lit ? 1 : 0.8) : n.s.step(lit ? 1 : 0.8, dt);
          n.g.setAttribute('transform', `scale(${sc.toFixed(4)})`);
        });
        if (!r.placed || reduced) {
          r.rx.snap(px);
          r.ry.snap(py);
          r.placed = true;
        }
        const x = r.rx.step(px, dt);
        const y = r.ry.step(py, dt);
        const speed = Math.hypot(r.rx.velocity, r.ry.velocity);
        const angle = (Math.atan2(r.ry.velocity, r.rx.velocity) * 180) / Math.PI;
        const st = reduced ? 0 : Math.min(0.5, speed * 0.0012);
        r.rider.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        r.body.setAttribute('transform', st > 0.01 ? `rotate(${angle.toFixed(1)}) scale(${(1 + st).toFixed(3)} ${(1 - st * 0.45).toFixed(3)})` : '');
      }
    });
  }, []);

  const current = path.levels[level];

  return (
    <section ref={rootRef} id="path" aria-labelledby="path-title" className="relative text-white" style={{ height: `${SECTION_SVH}svh`, background: C.blue }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="mx-auto flex w-full max-w-[1320px] min-h-0 flex-1 flex-col px-4 pt-24 pb-5 sm:px-6 sm:pb-8 lg:px-8 short:pt-4 short:pb-3">
          <div className="flex items-end justify-between gap-4">
            <div>
              <Eyebrow light>{path.eyebrow}</Eyebrow>
              <h2 id="path-title" className="mt-3 max-w-[16ch] text-[clamp(1.75rem,4.6vw,3.5rem)] leading-[1.2] font-black short:text-[1.5rem]">
                {path.heading.split('C1').map((part, i) => (i ? [<span key={i} className="latin">C1</span>, part] : part))}
              </h2>
            </div>
            <p className="shrink-0 text-end" aria-hidden>
              <span className="block text-[12.5px] font-bold text-white/60">{path.readout}</span>
              <span ref={codeRef} className="latin block text-[clamp(2.5rem,7vw,5.5rem)] leading-none font-bold text-[#f2b54a] short:text-[2.25rem]">A1</span>
            </p>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center py-3">
            {/* By orientation, not width: a phone held sideways gets the wide route. */}
            <RouteSvg route={WIDE} className="hidden h-auto max-h-full w-full landscape:block" />
            <RouteSvg route={TALL} className="h-full max-h-full w-auto max-w-full landscape:hidden" />
          </div>

          {/* Current level. */}
          <div className="grid gap-3 border-t border-white/15 pt-4 md:grid-cols-[auto_1fr_auto] md:items-end md:gap-10 md:pt-5">
            <p className="text-[13px] font-extrabold text-[#f2b54a]">
              <span className="latin">{current.code}</span> · {current.name}
            </p>
            <div key={level} className="animate-[leg-in_0.6s_cubic-bezier(0.2,0.7,0.1,1)]" aria-live="polite">
              <p className="max-w-[44rem] text-[15px] leading-7 text-white/85 sm:text-[17px] sm:leading-8">{current.body}</p>
            </div>
            <div className="flex gap-1.5" aria-hidden>
              {path.levels.map((l, i) => (
                <span key={l.code} className={`h-1 w-8 rounded-full transition-colors duration-500 ${i <= level ? 'bg-[#f2b54a]' : 'bg-white/20'}`} />
              ))}
            </div>
          </div>
          <p className="mt-3 text-[12px] text-white/55 short:hidden">{path.note}</p>
        </div>
      </div>
    </section>
  );
}
