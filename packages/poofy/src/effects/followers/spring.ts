/** Frame length the spring constants are tuned at. */
const FRAME = 1000 / 60;

/**
 * Frames to advance for `dt` ms, so a spring feels the same at any refresh
 * rate. Capped, so a long pause (a hidden tab) cannot launch the bodies.
 */
export const frames = (dt: number): number => Math.min(dt / FRAME, 3);

/**
 * One damped spring step on body `i` toward (tx, ty). `stiffness` pulls,
 * `damping` is the share of velocity kept per frame.
 */
export function pull(
  b: { x: number[]; y: number[]; vx: number[]; vy: number[] },
  i: number,
  tx: number,
  ty: number,
  stiffness: number,
  damping: number,
  f: number,
): void {
  const keep = damping ** f;
  const vx = ((b.vx[i] ?? 0) + (tx - (b.x[i] ?? 0)) * stiffness * f) * keep;
  const vy = ((b.vy[i] ?? 0) + (ty - (b.y[i] ?? 0)) * stiffness * f) * keep;
  b.vx[i] = vx;
  b.vy[i] = vy;
  b.x[i] = (b.x[i] ?? 0) + vx * f;
  b.y[i] = (b.y[i] ?? 0) + vy * f;
}

/** Bodies as parallel arrays, filled once, so a frame allocates nothing. */
export function bodies(count: number, x: number, y: number) {
  return {
    x: Array<number>(count).fill(x),
    y: Array<number>(count).fill(y),
    vx: Array<number>(count).fill(0),
    vy: Array<number>(count).fill(0),
  };
}

/** ms a follower takes to fade in on start and out on end. */
export const FADE = 200;
