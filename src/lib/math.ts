export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where `v` sits between `a` and `b`, clamped to 0–1. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

export const smoothstep = (t: number) => t * t * (3 - 2 * t);

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export const easeInQuad = (t: number) => t * t;

/**
 * Scroll progress through a tall section whose child is `position: sticky`.
 * 0 when the section's top meets the viewport top, 1 when the sticky child
 * is about to unpin.
 */
export function pinProgress(el: HTMLElement): { p: number; rect: DOMRect; vh: number } {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const span = Math.max(1, rect.height - vh);
  return { p: clamp(-rect.top / span), rect, vh };
}

/**
 * A damped spring that chases a target the scroll keeps moving. Its lag and
 * overshoot are the jelly; its velocity drives the squash and stretch.
 * Stiffness 170 / damping 14 is a damping ratio of about 0.55: one clear
 * overshoot and a small second wobble.
 */
export class Spring {
  value: number;
  velocity = 0;
  constructor(value: number, public stiffness = 170, public damping = 14) {
    this.value = value;
  }
  /** Advance by `dt` seconds. Substeps of 4 ms keep stiff springs stable at any frame rate. */
  step(target: number, dt: number) {
    let left = Math.min(dt, 0.064);
    while (left > 0) {
      const h = Math.min(left, 0.004);
      const a = this.stiffness * (target - this.value) - this.damping * this.velocity;
      this.velocity += a * h;
      this.value += this.velocity * h;
      left -= h;
    }
    return this.value;
  }
  snap(value: number) {
    this.value = value;
    this.velocity = 0;
    return value;
  }
}

/** Squash and stretch from a velocity: longer along the motion, thinner across it. */
export function stretch(velocity: number, k: number, max = 0.3): [sx: number, sy: number] {
  const s = clamp(Math.abs(velocity) * k, 0, max);
  return [1 - s * 0.55, 1 + s];
}
