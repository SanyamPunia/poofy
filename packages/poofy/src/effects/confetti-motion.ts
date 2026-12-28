import { cubicBezier } from "../core/easing";

/**
 * The motion of one confetti pixel. It matches the portfolio burst's WAAPI
 * keyframes: out fast, then a short fall as it fades, so the pixels read as
 * thrown rather than expanding on a ring.
 */
export const EASE = cubicBezier(0.2, 0.7, 0.4, 1);
/** Offset of the middle keyframe. */
export const SPLIT = 0.55;
/** The first keyframe sits 1px up and left, so a small pixel starts centred on the pointer. */
export const START = -1;

export interface Pose {
  x: number;
  y: number;
  scale: number;
  opacity: number;
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/**
 * Pose at `elapsed` ms, written into `out`, or null once the pixel has
 * finished. It fills a caller's object, because it runs for every pixel on
 * every frame and a new object each time is garbage the page has to collect.
 */
export function pose(
  dx: number,
  dy: number,
  fall: number,
  duration: number,
  elapsed: number,
  out: Pose,
): Pose | null {
  if (elapsed >= duration) return null;
  const t = EASE(Math.max(elapsed, 0) / duration);
  if (t <= SPLIT) {
    const k = t / SPLIT;
    out.x = lerp(START, dx * 0.75, k);
    out.y = lerp(START, dy * 0.65, k);
    out.scale = 1;
    out.opacity = lerp(0.95, 0.85, k);
    return out;
  }
  const k = (t - SPLIT) / (1 - SPLIT);
  out.x = lerp(dx * 0.75, dx, k);
  out.y = lerp(dy * 0.65, dy + fall, k);
  out.scale = lerp(1, 0.3, k);
  out.opacity = lerp(0.85, 0, k);
  return out;
}
