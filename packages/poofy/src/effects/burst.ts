import { cubicBezier } from "../core/easing";
import { clamp01, lerp } from "../core/math";
import type { Effect } from "../core/types";

export interface BurstOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Number of lines. */
  count: number;
  /** Distance the lines reach, in CSS px. */
  radius: number;
  /** Space left clear around the pointer, in CSS px. */
  gap: number;
  /** Line width, in CSS px. */
  width: number;
  /** ms. */
  duration: number;
}

const OUT = cubicBezier(0.16, 1, 0.3, 1);

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const burst: Effect<BurstOptions> = {
  name: "burst",
  kind: "burst",
  defaults: {
    color: "currentColor",
    count: 8,
    radius: 26,
    gap: 7,
    width: 2.5,
    duration: 380,
  },
  cost: (o) => o.count,
  create(point, o, env) {
    const color = env.color(o.color);
    // A small random turn, so two bursts in one place do not line up.
    const turn = env.random() * Math.PI;
    const reach = Math.max(o.radius, o.gap) + o.width + 1;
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
        return elapsed < o.duration;
      },
      draw(g) {
        const t = clamp01(elapsed / o.duration);
        // The head shoots out fast and the tail follows slowly, so each line
        // stretches out, then shrinks to nothing at the far end.
        const head = lerp(o.gap, o.radius, OUT(clamp01(t / 0.6)));
        const tail = lerp(o.gap, o.radius, t * t);
        if (head - tail < 0.5) return;
        g.strokeStyle = color;
        g.lineWidth = o.width;
        g.lineCap = "round";
        g.beginPath();
        for (let i = 0; i < o.count; i++) {
          const a = turn + (i / o.count) * Math.PI * 2;
          const c = Math.cos(a);
          const s = Math.sin(a);
          g.moveTo(point.x + c * tail, point.y + s * tail);
          g.lineTo(point.x + c * head, point.y + s * head);
        }
        g.stroke();
      },
      bounds: () => box,
    };
  },
};
