/**
 * Pure motion constants and Apple-derived gesture math for Template 2 (GSAP + CSS).
 */

/** Critically damped settle (maps closely to Apple damping: 1.0). */
export const T2_EASE_OUT = "power3.out";

/** Gentle overshoot reserved exclusively for momentum-driven releases (~damping: 0.8). */
export const T2_EASE_MOMENTUM = "back.out(1.15)";

export const T2_DURATION_FAST = 0.24;
export const T2_DURATION_SETTLE = 0.36;
export const T2_DURATION_REVEAL = 0.56;

export interface PointerSample {
  pos: number;
  time: number;
}

/**
 * Apple's exponential-decay momentum projection (Designing Fluid Interfaces, WWDC 2018).
 * @param initialVelocity Velocity in px/s.
 * @param decelerationRate ~0.998 for scroll feel, ~0.99 for snappy sheets/carousels.
 */
export function projectMomentum(
  initialVelocity: number,
  decelerationRate = 0.994
): number {
  return ((initialVelocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Progressive boundary resistance so edges feel soft instead of frozen.
 */
export function rubberband(
  overshoot: number,
  dimension: number,
  constant = 0.55
): number {
  if (dimension <= 0) return 0;
  return (
    (overshoot * dimension * constant) /
    (dimension + constant * Math.abs(overshoot))
  );
}

/**
 * Computes instantaneous pointer velocity in px/s from the most recent samples.
 */
export function computeVelocity(samples: PointerSample[]): number {
  if (samples.length < 2) return 0;
  const last = samples[samples.length - 1];
  const cutoff = last.time - 120;
  let first = samples[0];
  for (let i = samples.length - 2; i >= 0; i -= 1) {
    if (samples[i].time <= cutoff) {
      first = samples[i];
      break;
    }
    first = samples[i];
  }
  const dt = last.time - first.time;
  if (dt <= 0) return 0;
  return ((last.pos - first.pos) / dt) * 1000;
}

/** Returns true if the user requested reduced motion in OS/browser settings. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
