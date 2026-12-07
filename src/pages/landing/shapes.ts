/**
 * The page's shape set. Each side of the school, each level and each section
 * gets its own outline, so no single motif repeats down the page:
 *
 *   flower    six soft petals          kids
 *   tile      a rounded square, tilted teens
 *   arch      a pointed Persian arch,  adults
 *             after Taq-e Bostan in Kermanshah
 *   circle    the round table          private classes
 *   star      the eight-pointed star   IELTS
 *             of Persian tilework
 *   clover    a four-lobed quatrefoil  teacher training
 *
 * Every shape is a closed polygon in a unit box ([-1, 1] on both axes, centred on
 * the origin), so the same points draw an SVG path, a CSS clip-path or a badge.
 */

export type ShapeKind = 'flower' | 'tile' | 'arch' | 'circle' | 'star' | 'clover';

type Pt = [number, number];

const TAU = Math.PI * 2;

/** A shape given as radius by angle, with its first lobe pointing up. */
const polar = (n: number, r: (t: number) => number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU;
    const rr = r(t);
    return [rr * Math.sin(t), -rr * Math.cos(t)];
  });

function tile(): Pt[] {
  // A superellipse (|x|^4 + |y|^4 = 1), turned 8° so it sits like a dropped game tile.
  const n = 4;
  const turn = (8 * Math.PI) / 180;
  const k = 0.9;
  return Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * TAU;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const x = Math.sign(c) * Math.abs(c) ** (2 / n) * k;
    const y = Math.sign(s) * Math.abs(s) ** (2 / n) * k;
    return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
  });
}

function arch(): Pt[] {
  // Straight sides up to the springing line, then two arcs that meet in a point.
  const w = 0.8; // half width
  const h = 0.92; // rise of the arch above the springing line
  const y0 = -1 + h;
  const rho = (w * w + h * h) / (2 * w);
  const cx = w - rho; // centre of the right-hand arc; the left one mirrors it
  const top = Math.acos(-cx / rho);
  const arc: Pt[] = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 23) * top;
    return [cx + rho * Math.cos(a), y0 - rho * Math.sin(a)];
  });
  const side = (x: number): Pt[] => Array.from({ length: 6 }, (_, i) => [x, 1 - (i / 6) * (1 - y0)]);
  const right = [...side(w), ...arc];
  const left = right.slice(0, -1).reverse().map(([x, y]): Pt => [-x, y]);
  return [...right, ...left];
}

function star(): Pt[] {
  // Two squares laid over each other at 45°: the inner corners sit at cos 45° / cos 22.5°.
  const inner = Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8);
  return polar(16, (t) => (Math.round((t / TAU) * 16) % 2 ? inner : 1));
}

const RAW: Record<ShapeKind, Pt[]> = {
  flower: polar(120, (t) => 0.85 + 0.15 * Math.cos(6 * t)),
  tile: tile(),
  arch: arch(),
  circle: polar(72, () => 1),
  star: star(),
  clover: polar(120, (t) => 0.72 + 0.28 * Math.abs(Math.cos(2 * t))),
};

/** Nearest distance from the centre to the outline: how far a clip must grow to cover a point. */
function inset(pts: Pt[]) {
  let m = Infinity;
  pts.forEach(([ax, ay], i) => {
    const [bx, by] = pts[(i + 1) % pts.length];
    const dx = bx - ax;
    const dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / len)) : 0;
    m = Math.min(m, Math.hypot(ax + t * dx, ay + t * dy));
  });
  return m;
}

export const SHAPES: Record<ShapeKind, { pts: Pt[]; inset: number }> = Object.fromEntries(
  Object.entries(RAW).map(([k, pts]) => [k, { pts, inset: inset(pts) }]),
) as Record<ShapeKind, { pts: Pt[]; inset: number }>;

const f = (n: number) => +n.toFixed(4);

/** SVG path data for a shape centred on (cx, cy) with half-size r. */
export function shapePath(kind: ShapeKind, cx = 0, cy = 0, r = 1) {
  return `M${SHAPES[kind].pts.map(([x, y]) => `${f(cx + x * r)} ${f(cy + y * r)}`).join('L')}Z`;
}

/** CSS clip-path polygon, in px, for a shape centred on (cx, cy) with half-size r. */
export function shapeClip(kind: ShapeKind, cx: number, cy: number, r: number) {
  return `polygon(${SHAPES[kind].pts.map(([x, y]) => `${(cx + x * r).toFixed(1)}px ${(cy + y * r).toFixed(1)}px`).join(',')})`;
}

/** The order shapes take when a run of things (ticker dots, list badges, tiles) cycles through them. */
export const CYCLE: ShapeKind[] = ['flower', 'tile', 'circle', 'star', 'clover', 'arch'];
