import { cubicBezier } from "../core/easing";
import { clamp01, lerp } from "../core/math";
import type { Effect } from "../core/types";

export interface PoofOptions {
  /** CSS color. Default `currentColor`, the text color where the event happened. */
  color: string;
  /** Number of puffs in the cloud. */
  count: number;
  /** Puff radius at its largest, in CSS px. */
  size: number;
  /** How far the puffs spread from the pointer, in CSS px. */
  spread: number;
  /** How far the cloud drifts up as it fades, in CSS px. */
  rise: number;
  /** ms. */
  duration: number;
  /** Opacity of the cloud at the start. */
  opacity: number;
}

interface Puff {
  dx: number;
  dy: number;
  size: number;
  delay: number;
}

const OUT = cubicBezier(0.16, 1, 0.3, 1);

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const poof: Effect<PoofOptions> = {
  name: "poof",
  kind: "burst",
  defaults: {
    color: "currentColor",
    count: 7,
    size: 9,
    spread: 16,
    rise: 10,
    duration: 560,
    opacity: 0.32,
  },
  cost: (o) => o.count,
  create(point, o, env) {
    const color = env.color(o.color);
    const puffs: Puff[] = [];
    for (let i = 0; i < o.count; i++) {
      const angle = (i / o.count) * Math.PI * 2 + env.random() * 0.6;
      const distance = o.spread * (0.55 + env.random() * 0.45);
      puffs.push({
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance,
        size: o.size * (0.6 + env.random() * 0.4),
        delay: env.random() * 0.12 * o.duration,
      });
    }
    const reach = o.spread + o.size * 1.4 + 2;
    const box = {
      x: point.x - reach,
      y: point.y - reach - o.rise,
      width: reach * 2,
      height: reach * 2 + o.rise,
    };
    const life = o.duration * 1.12;
    let elapsed = 0;
    return {
      step(dt) {
        elapsed += dt;
        return elapsed < life;
      },
      draw(g) {
        // One path for every puff and one fill, so overlaps do not darken:
        // the cloud reads as one soft shape.
        const t = clamp01(elapsed / life);
        g.globalAlpha = o.opacity * (1 - t) ** 1.5;
        g.fillStyle = color;
        g.beginPath();
        for (const p of puffs) {
          const local = clamp01((elapsed - p.delay) / o.duration);
          if (local <= 0) continue;
          const k = OUT(local);
          // Billows out fast and swells while it drifts up.
          const x = point.x + p.dx * k;
          const y = point.y + p.dy * k - o.rise * local;
          const r = p.size * lerp(0.35, 1.4, k);
          g.moveTo(x + r, y);
          g.arc(x, y, r, 0, Math.PI * 2);
        }
        g.fill();
      },
      bounds: () => box,
    };
  },
};
