import { cubicBezier } from "../core/easing";
import { clamp01, lerp } from "../core/math";
import type { Effect } from "../core/types";

export interface RippleOptions {
  /** CSS color. Default `currentColor`, the text color where the event happened. */
  color: string;
  /** Radius each ring reaches, in CSS px. */
  radius: number;
  /** Ring stroke width at the start, in CSS px. It thins as the ring grows. */
  width: number;
  /** Life of one ring in ms. */
  duration: number;
  /** Number of rings. */
  rings: number;
  /** ms between rings. */
  gap: number;
  /** Opacity at the start. */
  opacity: number;
}

const EASE = cubicBezier(0.2, 0.7, 0.4, 1);

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const ripple: Effect<RippleOptions> = {
  name: "ripple",
  kind: "burst",
  defaults: {
    color: "currentColor",
    radius: 28,
    width: 2,
    duration: 480,
    rings: 2,
    gap: 90,
    opacity: 0.5,
  },
  cost: (o) => o.rings,
  create(point, o, env) {
    const color = env.color(o.color);
    const life = o.duration + Math.max(o.rings - 1, 0) * o.gap;
    const reach = o.radius + o.width + 1;
    const box = {
      x: point.x - reach,
      y: point.y - reach,
      width: reach * 2,
      height: reach * 2,
    };
    let elapsed = 0;
    return {
      step(dt) {
        elapsed += dt;
        return elapsed < life;
      },
      draw(g) {
        g.strokeStyle = color;
        for (let i = 0; i < o.rings; i++) {
          const t = clamp01((elapsed - i * o.gap) / o.duration);
          if (t <= 0 || t >= 1) continue;
          const k = EASE(t);
          // A later ring is a little smaller, so the pair reads as a wave.
          const r = Math.max(lerp(2, o.radius * (1 - i * 0.18), k), 0);
          g.globalAlpha = o.opacity * (1 - t) * (1 - t);
          g.lineWidth = lerp(o.width, o.width * 0.35, k);
          g.beginPath();
          g.arc(point.x, point.y, r, 0, Math.PI * 2);
          g.stroke();
        }
      },
      bounds: () => box,
    };
  },
};
