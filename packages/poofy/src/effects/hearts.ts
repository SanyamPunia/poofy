import { cubicBezier } from "../core/easing";
import { clamp01 } from "../core/math";
import type { Effect } from "../core/types";

export interface HeartsOptions {
  /** Number of hearts. */
  count: number;
  /** CSS colors, used in turn. */
  colors: readonly string[];
  /** Heart width, in CSS px. */
  size: number;
  /** How far the hearts float up, in CSS px. */
  rise: number;
  /** How far apart the hearts drift sideways, in CSS px. */
  spread: number;
  /** ms. */
  duration: number;
}

interface Heart {
  drift: number;
  size: number;
  tilt: number;
  delay: number;
  color: string;
}

const OUT = cubicBezier(0.22, 1, 0.36, 1);
/** Overshoots past 1, so a heart pops in. */
const POP = cubicBezier(0.34, 1.56, 0.64, 1);

/** A heart of width `s` centred on x, y, its point at the bottom. */
function heart(g: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  const h = s / 2;
  g.beginPath();
  g.moveTo(x, y + h * 0.9);
  g.bezierCurveTo(x - h * 1.1, y + h * 0.1, x - h, y - h * 0.9, x, y - h * 0.35);
  g.bezierCurveTo(x + h, y - h * 0.9, x + h * 1.1, y + h * 0.1, x, y + h * 0.9);
  g.fill();
}

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const hearts: Effect<HeartsOptions> = {
  name: "hearts",
  kind: "burst",
  defaults: {
    count: 3,
    colors: ["#ec6f8e", "#f49ab0"],
    size: 14,
    rise: 42,
    spread: 16,
    duration: 900,
  },
  cost: (o) => o.count,
  create(point, o, env) {
    const colors = (o.colors.length > 0 ? o.colors : ["currentColor"]).map(env.color);
    const list: Heart[] = [];
    for (let i = 0; i < o.count; i++) {
      // Spread evenly from left to right, with a little noise.
      const side = o.count > 1 ? (i / (o.count - 1)) * 2 - 1 : 0;
      list.push({
        drift: (side + (env.random() - 0.5) * 0.5) * o.spread,
        size: o.size * (0.75 + env.random() * 0.35),
        tilt: (env.random() - 0.5) * 0.5,
        delay: i * 0.12 * o.duration,
        color: colors[i % colors.length] as string,
      });
    }
    // The pop overshoots to about 1.1 of the size.
    const half = o.spread * 1.25 + o.size * 0.8 + 2;
    const box = {
      x: point.x - half,
      y: point.y - o.rise - o.size - 2,
      width: half * 2,
      height: o.rise + o.size * 1.6 + 4,
    };
    const life = o.duration + Math.max(o.count - 1, 0) * 0.12 * o.duration;
    let elapsed = 0;
    return {
      step(dt) {
        elapsed += dt;
        return elapsed < life;
      },
      draw(g) {
        for (const h of list) {
          const t = clamp01((elapsed - h.delay) / o.duration);
          if (t <= 0 || t >= 1) continue;
          const k = OUT(t);
          const x = point.x + h.drift * k;
          const y = point.y - o.rise * k;
          g.globalAlpha = t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45;
          g.fillStyle = h.color;
          g.save();
          g.translate(x, y);
          g.rotate(h.tilt * k);
          heart(g, 0, 0, h.size * POP(clamp01(t / 0.3)));
          g.restore();
        }
      },
      bounds: () => box,
    };
  },
};
