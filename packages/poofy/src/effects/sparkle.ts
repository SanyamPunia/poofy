import { cubicBezier } from "../core/easing";
import { clamp01 } from "../core/math";
import type { Effect } from "../core/types";

export interface SparkleOptions {
  count: number;
  /** CSS colors, used in turn. */
  colors: readonly string[];
  /** Star size at its peak, in CSS px. */
  size: number;
  minDistance: number;
  maxDistance: number;
  /** ms. */
  duration: number;
}

interface Star {
  dx: number;
  dy: number;
  size: number;
  spin: number;
  delay: number;
  color: string;
}

const OUT = cubicBezier(0.16, 1, 0.3, 1);

/** A four-point star with concave sides, centred on 0, 0, of outer radius 1. */
function star(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angle: number,
): void {
  const c = Math.cos(angle) * r;
  const s = Math.sin(angle) * r;
  const pinch = 0.18;
  g.beginPath();
  g.moveTo(x + c, y + s);
  g.quadraticCurveTo(x + (c - s) * pinch, y + (s + c) * pinch, x - s, y + c);
  g.quadraticCurveTo(x - (c + s) * pinch, y + (c - s) * pinch, x - c, y - s);
  g.quadraticCurveTo(x - (c - s) * pinch, y - (s + c) * pinch, x + s, y - c);
  g.quadraticCurveTo(x + (c + s) * pinch, y - (c - s) * pinch, x + c, y + s);
  g.fill();
}

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const sparkle: Effect<SparkleOptions> = {
  name: "sparkle",
  kind: "burst",
  defaults: {
    count: 6,
    colors: ["#f5b942", "#f59e0b", "#fbbf24"],
    size: 7,
    minDistance: 14,
    maxDistance: 30,
    duration: 560,
  },
  cost: (o) => o.count,
  create(point, o, env) {
    const colors = (o.colors.length > 0 ? o.colors : ["currentColor"]).map(env.color);
    const stars: Star[] = [];
    for (let i = 0; i < o.count; i++) {
      const angle = (i / o.count) * Math.PI * 2 + env.random() * 0.8;
      const distance = o.minDistance + env.random() * (o.maxDistance - o.minDistance);
      stars.push({
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance,
        size: o.size * (0.6 + env.random() * 0.4),
        spin: (env.random() - 0.5) * Math.PI,
        delay: env.random() * 0.15 * o.duration,
        color: colors[i % colors.length] ?? "currentColor",
      });
    }
    // Either distance can be the larger one, so the box holds both.
    const reach = Math.max(o.minDistance, o.maxDistance) + o.size + 2;
    const box = {
      x: point.x - reach,
      y: point.y - reach,
      width: reach * 2,
      height: reach * 2,
    };
    const life = o.duration * 1.15;
    let elapsed = 0;
    return {
      step(dt) {
        elapsed += dt;
        return elapsed < life;
      },
      draw(g) {
        for (const s of stars) {
          const t = clamp01((elapsed - s.delay) / o.duration);
          if (t <= 0 || t >= 1) continue;
          const k = OUT(t);
          // Grows fast, holds, then shrinks away, so each star twinkles once.
          const scale = Math.sin(Math.PI * Math.min(t * 1.4, 1));
          g.globalAlpha = 1 - t * t;
          g.fillStyle = s.color;
          star(g, point.x + s.dx * k, point.y + s.dy * k, s.size * scale, s.spin * k);
        }
      },
      bounds: () => box,
    };
  },
};
