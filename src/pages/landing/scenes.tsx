import type { CSSProperties, ReactNode } from 'react';
import { C, type SideId } from './content';
import { shapePath, type ShapeKind } from './shapes';

/**
 * The pieces inside each side's window. One hand for all of them: a flat KLS
 * colour, an outline in the slide's line colour and a hard offset shadow.
 * Sizes are in `cqmin` of the window box, so a scene keeps its composition from a
 * 150px phone window to a 700px desktop one. Positions are the piece's centre, in %
 * of the box; `depth` scales how far it travels (springs, parallax, the zoom-through).
 */

export interface Piece {
  x: number;
  y: number;
  depth: number;
  rot: number;
  node: ReactNode;
}

const LINE: Record<SideId, string> = {
  kids: C.navy, teens: C.navy, adults: C.ink, private: C.navy, ielts: '#07081f', ttc: C.navy,
};

const sticker = (line: string, bg: string, fg: string, radius = 3.4): CSSProperties => ({
  background: bg,
  color: fg,
  border: `0.6cqmin solid ${line}`,
  borderRadius: `${radius}cqmin`,
  boxShadow: `1.4cqmin 1.4cqmin 0 ${line}`,
});

const LATIN = 'latin font-bold';

function Block({ line, bg, fg, ch }: { line: string; bg: string; fg: string; ch: string }) {
  return (
    <div className={`${LATIN} grid size-[21cqmin] place-items-center text-[13cqmin] leading-none`} style={sticker(line, bg, fg, 3)}>
      {ch}
    </div>
  );
}

function Bubble({ line, bg, fg, children, tail = 'start', latin = true, size = 5 }: { line: string; bg: string; fg: string; children: ReactNode; tail?: 'start' | 'end'; latin?: boolean; size?: number }) {
  return (
    <div className="relative">
      <div className={`${latin ? LATIN : 'font-black'} relative z-10 px-[3.6cqmin] py-[2.2cqmin] whitespace-nowrap`} style={{ ...sticker(line, bg, fg, 6), fontSize: `${size}cqmin`, lineHeight: 1.15 }}>
        {children}
      </div>
      {/* the tail: a square turned 45°, tucked under the bubble's edge */}
      <span
        aria-hidden
        className="absolute -bottom-[2.2cqmin] z-0 size-[4.6cqmin] rotate-45"
        style={{ background: bg, border: `0.6cqmin solid ${line}`, [tail === 'start' ? 'left' : 'right']: '5cqmin', boxShadow: `1cqmin 1cqmin 0 ${line}` }}
      />
    </div>
  );
}

function Chip({ line, bg, fg, children, latin = false, size = 4.2 }: { line: string; bg: string; fg: string; children: ReactNode; latin?: boolean; size?: number }) {
  return (
    <div className={`${latin ? LATIN : 'font-black'} px-[3.4cqmin] py-[1.6cqmin] whitespace-nowrap`} style={{ ...sticker(line, bg, fg, 99), fontSize: `${size}cqmin`, lineHeight: 1.2 }}>
      {children}
    </div>
  );
}

function Badge({ kind, line, bg, fg, children, size = 21 }: { kind: ShapeKind; line: string; bg: string; fg: string; children: ReactNode; size?: number }) {
  const d = shapePath(kind, 0, 0, 0.94);
  return (
    <div className="relative grid place-items-center" style={{ width: `${size}cqmin`, height: `${size}cqmin`, color: fg }}>
      <svg viewBox="-1 -1 2 2" className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <path d={d} fill={line} transform="translate(0.1 0.1)" />
        <path d={d} fill={bg} stroke={line} strokeWidth="0.057" strokeLinejoin="round" />
      </svg>
      <span className="relative">{children}</span>
    </div>
  );
}

function Burst({ line, bg, fg, children, size = 20 }: { line: string; bg: string; fg: string; children: ReactNode; size?: number }) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 36 : 48;
    const a = (i / 24) * Math.PI * 2;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <div className="relative grid place-items-center" style={{ width: `${size}cqmin`, height: `${size}cqmin`, color: fg }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <polygon points={pts} fill={line} transform="translate(4 4)" />
        <polygon points={pts} fill={bg} stroke={line} strokeWidth="2.6" strokeLinejoin="round" />
      </svg>
      <span className="relative">{children}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ scenes */

function kids(): Piece[] {
  const l = LINE.kids;
  return [
    { x: 36, y: 66, depth: 1, rot: -8, node: <Block line={l} bg={C.white} fg={C.navy} ch="A" /> },
    { x: 60, y: 67, depth: 1.15, rot: 6, node: <Block line={l} bg={C.blue} fg={C.white} ch="B" /> },
    { x: 48, y: 43, depth: 1.35, rot: -3, node: <Block line={l} bg={C.navy} fg={C.saffron} ch="C" /> },
    { x: 27, y: 24, depth: 1.7, rot: -7, node: <Bubble line={l} bg={C.white} fg={C.navy}>Hello!</Bubble> },
    { x: 77, y: 30, depth: 1.9, rot: 10, node: <Burst line={l} bg={C.blue} fg={C.white}><span className={`${LATIN} text-[6.4cqmin]`}>A+</span></Burst> },
    { x: 70, y: 88, depth: 2.1, rot: 4, node: <Chip line={l} bg={C.navy} fg={C.saffron}>۷ تا ۱۱ سال</Chip> },
  ];
}

function teens(): Piece[] {
  const l = LINE.teens;
  return [
    {
      x: 42, y: 50, depth: 1, rot: -5,
      node: (
        <div dir="ltr" className="flex w-[40cqmin] flex-col gap-[2.4cqmin] p-[3cqmin]" style={sticker(l, C.cream, C.navy, 5)}>
          <span className={`${LATIN} self-start rounded-[3cqmin] px-[2.6cqmin] py-[1.4cqmin] text-[4.2cqmin]`} style={{ background: C.lilac }}>Word game?</span>
          <span className={`${LATIN} self-end rounded-[3cqmin] px-[2.6cqmin] py-[1.4cqmin] text-[4.2cqmin] text-white`} style={{ background: C.blue }}>Game on!</span>
          <span className={`${LATIN} self-start rounded-[3cqmin] px-[2.6cqmin] py-[1.4cqmin] text-[4.2cqmin]`} style={{ background: C.lilac }}>Level 5 ✓</span>
        </div>
      ),
    },
    {
      x: 67, y: 79, depth: 1.4, rot: 4,
      node: (
        <div dir="ltr" className="w-[38cqmin] p-[2.6cqmin]" style={sticker(l, C.white, C.navy, 4)}>
          <div className={`${LATIN} flex justify-between text-[3.6cqmin]`}><span>Vocabulary</span><span>+50 XP</span></div>
          <div className="mt-[1.6cqmin] h-[3cqmin] overflow-hidden rounded-full" style={{ background: C.lilacSoft, border: `0.5cqmin solid ${l}` }}>
            <div className="h-full w-[72%]" style={{ background: C.saffron }} />
          </div>
        </div>
      ),
    },
    { x: 76, y: 27, depth: 1.75, rot: 8, node: <Badge kind="flower" line={l} bg={C.saffron} fg={C.navy}><span className={`${LATIN} text-[7cqmin]`}>B2</span></Badge> },
    { x: 22, y: 82, depth: 2, rot: -6, node: <Chip line={l} bg={C.white} fg={C.navy} latin>Level up!</Chip> },
  ];
}

function adults(): Piece[] {
  const l = LINE.adults;
  return [
    {
      x: 40, y: 46, depth: 1, rot: -4,
      node: (
        <div className="relative grid size-[36cqmin] place-items-center rounded-full" style={{ background: C.cream, border: `0.6cqmin solid ${l}`, boxShadow: `1.4cqmin 1.4cqmin 0 ${l}` }}>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="absolute top-1/2 left-1/2 h-[1.4cqmin] w-[0.6cqmin] rounded-full" style={{ background: C.navy, transform: `translate(-50%,-50%) rotate(${i * 30}deg) translateY(-15cqmin)` }} />
          ))}
          <span className="absolute top-1/2 left-1/2 h-[10cqmin] w-[1.2cqmin] origin-bottom rounded-full" style={{ background: C.navy, transform: 'translate(-50%,-100%) rotate(240deg)' }} />
          <span className="absolute top-1/2 left-1/2 h-[13cqmin] w-[0.8cqmin] origin-bottom rounded-full" style={{ background: C.saffronDeep, transform: 'translate(-50%,-100%)' }} />
          <span className="absolute top-1/2 left-1/2 size-[2.6cqmin] -translate-1/2 rounded-full" style={{ background: C.navy }} />
          <span className={`${LATIN} absolute bottom-[7cqmin] text-[3.6cqmin]`} style={{ color: C.navy }}>8:00 – 20:00</span>
        </div>
      ),
    },
    { x: 69, y: 22, depth: 1.6, rot: 5, node: <Bubble line={l} bg={C.white} fg={C.navy} tail="end">Nice to meet you.</Bubble> },
    {
      x: 68, y: 70, depth: 1.3, rot: 3,
      node: (
        <div dir="ltr" className="flex w-[30cqmin] flex-col gap-[1.2cqmin]">
          {[{ t: 'Speak', bg: C.saffron, w: '92%' }, { t: 'Listen', bg: C.lilac, w: '100%' }, { t: 'Write', bg: C.cream, w: '86%' }].map((b) => (
            <div key={b.t} className={`${LATIN} px-[2.4cqmin] py-[1.4cqmin] text-[3.6cqmin]`} style={{ ...sticker(l, b.bg, C.navy, 1.6), width: b.w }}>{b.t}</div>
          ))}
        </div>
      ),
    },
    { x: 30, y: 85, depth: 1.9, rot: -3, node: <Chip line={l} bg={C.saffron} fg={C.navy} size={3.8}>ترمیک · فشرده · فوق‌فشرده</Chip> },
  ];
}

function privateClass(): Piece[] {
  const l = LINE.private;
  const seats = [C.blue, C.navy, C.lilac, C.white];
  return [
    {
      x: 50, y: 52, depth: 1, rot: -3,
      node: (
        <div className="w-[56cqmin] p-[3.4cqmin]" style={sticker(l, C.cream, C.navy, 5)}>
          <div className="flex justify-between gap-[2cqmin]">
            {seats.map((s, i) => (
              <span key={s} className="grid size-[10.5cqmin] place-items-center rounded-full text-[5cqmin] font-black" style={{ background: s, color: i < 2 ? C.white : C.navy, border: `0.6cqmin solid ${l}` }}>
                {(i + 1).toLocaleString('fa-IR')}
              </span>
            ))}
          </div>
          <div className="mt-[2.6cqmin] h-[0.6cqmin] rounded-full" style={{ background: l, opacity: 0.15 }} />
          <div className="mt-[2cqmin] text-[4.2cqmin] font-black">حداکثر چهار نفر</div>
        </div>
      ),
    },
    {
      x: 28, y: 22, depth: 1.5, rot: -6,
      node: (
        <div dir="ltr" className="w-[28cqmin] p-[2cqmin]" style={sticker(l, C.navy, C.white, 3)}>
          <div className="aspect-video rounded-[2cqmin]" style={{ background: C.blue }}>
            <span className="m-[1.6cqmin] inline-block size-[2.4cqmin] rounded-full" style={{ background: C.saffron }} />
          </div>
          <div className={`${LATIN} mt-[1.4cqmin] text-[3.4cqmin]`}>Online</div>
        </div>
      ),
    },
    { x: 72, y: 82, depth: 1.8, rot: 4, node: <Bubble line={l} bg={C.white} fg={C.navy} tail="end">Just the four of us.</Bubble> },
    { x: 76, y: 22, depth: 2, rot: 7, node: <Chip line={l} bg={C.blue} fg={C.white}>آنلاین یا حضوری</Chip> },
  ];
}

function ieltsScene(): Piece[] {
  const l = LINE.ielts;
  const subs: [string, string][] = [['L', '8.0'], ['R', '7.5'], ['W', '6.5'], ['S', '7.0']];
  return [
    {
      x: 48, y: 47, depth: 1, rot: -4,
      node: (
        <div dir="ltr" className="w-[48cqmin] p-[3.4cqmin]" style={sticker(l, C.cream, C.navy, 4)}>
          <div className={`${LATIN} text-[3.4cqmin] tracking-[0.12em] uppercase opacity-70`}>Overall band</div>
          <div className={`${LATIN} text-[18cqmin] leading-[0.95]`}>7.5</div>
          <div className="mt-[2cqmin] grid grid-cols-4 gap-[1.4cqmin]">
            {subs.map(([k, v]) => (
              <span key={k} className={`${LATIN} rounded-[1.6cqmin] py-[1cqmin] text-center text-[3.2cqmin]`} style={{ background: C.lilac }}>
                {k} {v}
              </span>
            ))}
          </div>
        </div>
      ),
    },
    { x: 74, y: 20, depth: 1.6, rot: 6, node: <Chip line={l} bg={C.saffron} fg={C.navy} latin size={4.6}>02:45:00</Chip> },
    {
      x: 24, y: 78, depth: 1.9, rot: -12,
      node: (
        <div className="grid size-[20cqmin] place-items-center rounded-full" style={{ border: `0.9cqmin dashed ${C.saffron}`, color: C.saffron }}>
          <span className={`${LATIN} text-[5cqmin] tracking-[0.1em]`}>MOCK</span>
        </div>
      ),
    },
    { x: 72, y: 82, depth: 1.3, rot: 3, node: <Chip line={l} bg={C.blue} fg={C.white}>کارنامه تفکیکی</Chip> },
  ];
}

function ttc(): Piece[] {
  const l = LINE.ttc;
  return [
    {
      x: 42, y: 55, depth: 1, rot: -4,
      node: (
        <div dir="ltr" className="w-[46cqmin] p-[3.4cqmin]" style={sticker(l, C.white, C.navy, 4)}>
          <div className={`${LATIN} text-[4.4cqmin]`}>Lesson plan</div>
          <ol className="mt-[1.8cqmin] grid gap-[1.2cqmin]">
            {['Warm-up', 'Present', 'Practise', 'Review'].map((s, i) => (
              <li key={s} className={`${LATIN} flex items-center gap-[2cqmin] text-[3.6cqmin] font-semibold`}>
                <span className="grid size-[5cqmin] shrink-0 place-items-center rounded-full text-[3cqmin]" style={{ background: i === 1 ? C.saffron : C.lilacSoft, border: `0.5cqmin solid ${l}` }}>{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      ),
    },
    {
      x: 72, y: 26, depth: 1.6, rot: 8,
      node: (
        <Burst line={l} bg={C.saffron} fg={C.navy} size={26}>
          <span className={`${LATIN} block text-center leading-none`}><span className="block text-[7cqmin]">TTC</span><span className="block text-[2.4cqmin] tracking-[0.2em]">CERTIFIED</span></span>
        </Burst>
      ),
    },
    { x: 26, y: 20, depth: 1.8, rot: -6, node: <Bubble line={l} bg={C.navy} fg={C.white}>Ready, teacher?</Bubble> },
    { x: 74, y: 84, depth: 2, rot: 3, node: <Chip line={l} bg={C.navy} fg={C.saffron}>۴۰ تا ۵۰ ساعت</Chip> },
  ];
}

export const SCENES: Record<SideId, () => Piece[]> = {
  kids, teens, adults, private: privateClass, ielts: ieltsScene, ttc,
};

/** Each side's window has its own outline (landing/shapes); the next side bursts out of it in its own. */
export const WINDOW: Record<SideId, ShapeKind> = {
  kids: 'flower', teens: 'tile', adults: 'arch', private: 'circle', ielts: 'star', ttc: 'clover',
};

/** The window itself: the side's shape, a fine dot grid, and a dashed inner outline. */
export function Window({ id, fill, line }: { id: SideId; fill: string; line: string }) {
  const kind = WINDOW[id];
  return (
    <svg viewBox="-1 -1 2 2" className="absolute inset-0 size-full overflow-visible" aria-hidden>
      <defs>
        <pattern id={`dots-${id}`} width="0.08" height="0.08" patternUnits="userSpaceOnUse">
          <circle cx="0.04" cy="0.04" r="0.0084" fill={line} opacity="0.22" />
        </pattern>
      </defs>
      <path d={shapePath(kind, 0, 0, 0.96)} fill={fill} />
      <path d={shapePath(kind, 0, 0, 0.96)} fill={`url(#dots-${id})`} />
      <path d={shapePath(kind, 0, 0, 0.85)} fill="none" stroke={line} strokeOpacity="0.28" strokeWidth="0.01" strokeDasharray="0.028 0.032" />
    </svg>
  );
}

export const sceneLine = (id: SideId) => LINE[id];
