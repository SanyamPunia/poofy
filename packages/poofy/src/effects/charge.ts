import { cubicBezier } from "../core/easing";
import { clamp01, lerp } from "../core/math";
import type { Effect } from "../core/types";

export interface ChargeOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Ring radius in CSS px. */
  radius: number;
  /** Ring stroke width in CSS px. */
  width: number;
  /** Opacity of the empty track under the ring. */
  track: number;
  /** Particles thrown on a full release. A partial hold throws fewer. */
  count: number;
  /** ms of the release. */
  release: number;
}

const OUT = cubicBezier(0.16, 1, 0.3, 1);
const APPEAR = 120;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const charge: Effect<ChargeOptions> = {
  name: "charge",
  kind: "stream",
  defaults: {
    color: "currentColor",
    radius: 16,
    width: 3,
    track: 0.18,
    count: 10,
    release: 380,
  },
  cost: (o) => o.count + 2,
  create(point, o, env) {
    const color = env.color(o.color);
    let progress = point.progress ?? 0;
    let age = 0;
    let released: number | null = null;
    let thrown: { dx: number; dy: number }[] = [];
    const reach = o.radius * 2 + o.width + 30;
    const box = {
      x: point.x - reach,
      y: point.y - reach,
      width: reach * 2,
      height: reach * 2,
    };

    return {
      update(p) {
        if (released === null) progress = p.progress ?? progress;
      },
      end(p) {
        if (released !== null) return;
        progress = p.progress ?? progress;
        released = age;
        // The release is as big as the charge.
        const n = Math.round(o.count * progress);
        thrown = Array.from({ length: n }, (_, i) => {
          const angle = (i / Math.max(n, 1)) * Math.PI * 2 + env.random() * 0.4;
          const distance = o.radius + 8 + env.random() * 14;
          return { dx: Math.cos(angle) * distance, dy: Math.sin(angle) * distance };
        });
      },
      step(dt) {
        age += dt;
        return released === null || age - released < o.release;
      },
      draw(g) {
        g.strokeStyle = color;
        g.fillStyle = color;
        g.lineCap = "round";
        g.lineWidth = o.width;
        if (released === null) {
          const k = OUT(clamp01(age / APPEAR));
          const r = o.radius * lerp(0.6, 1, k);
          g.globalAlpha = o.track * k;
          g.beginPath();
          g.arc(point.x, point.y, r, 0, Math.PI * 2);
          g.stroke();
          if (progress > 0) {
            g.globalAlpha = k;
            g.beginPath();
            g.arc(
              point.x,
              point.y,
              r,
              -Math.PI / 2,
              -Math.PI / 2 + progress * Math.PI * 2,
            );
            g.stroke();
          }
          return;
        }
        const t = clamp01((age - released) / o.release);
        const k = OUT(t);
        g.globalAlpha = (1 - t) * Math.max(progress, 0.25);
        g.lineWidth = o.width * (1 - k * 0.7);
        g.beginPath();
        g.arc(
          point.x,
          point.y,
          o.radius * lerp(1, 1 + 0.8 * progress, k),
          0,
          Math.PI * 2,
        );
        g.stroke();
        g.globalAlpha = 1 - t;
        const size = 3 * (1 - t * 0.6);
        for (const d of thrown) {
          g.fillRect(
            point.x + d.dx * k - size / 2,
            point.y + d.dy * k - size / 2,
            size,
            size,
          );
        }
      },
      bounds: () => box,
    };
  },
};
