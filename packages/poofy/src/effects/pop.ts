import { cubicBezier } from "../core/easing";
import { clamp01, lerp } from "../core/math";
import type { Effect } from "../core/types";

export interface PopOptions {
  text: string;
  /** CSS color. Default `currentColor`. */
  color: string;
  /** A canvas font string. Canvas cannot read CSS variables here. */
  font: string;
  /** How far the text rises, in CSS px. */
  rise: number;
  /** ms. */
  duration: number;
}

const RISE = cubicBezier(0.16, 1, 0.3, 1);
/** Overshoots past 1, so the text lands with a small bounce. */
const POP = cubicBezier(0.34, 1.56, 0.64, 1);

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const pop: Effect<PopOptions> = {
  name: "pop",
  kind: "burst",
  defaults: {
    text: "+1",
    color: "currentColor",
    font: "600 14px system-ui, sans-serif",
    rise: 26,
    duration: 720,
  },
  cost: 1,
  create(point, o, env) {
    const color = env.color(o.color);
    const box = { x: point.x, y: point.y, width: 0, height: 0 };
    let elapsed = 0;
    // Measured on the first draw, because only the canvas knows the font's real
    // width. The text and font never change, and the transform does not
    // affect the measure.
    let m: TextMetrics | undefined;
    return {
      step(dt) {
        elapsed += dt;
        return elapsed < o.duration;
      },
      draw(g) {
        const t = clamp01(elapsed / o.duration);
        const scale = lerp(0.6, 1, POP(clamp01(t / 0.35)));
        const y = point.y - 8 - o.rise * RISE(t);
        g.globalAlpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
        g.fillStyle = color;
        g.font = o.font;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.transform(scale, 0, 0, scale, point.x, y);
        g.fillText(o.text, 0, 0);
        m ??= g.measureText(o.text);
        const w = (m.width / 2) * 1.1 * scale + 2;
        const up = (m.actualBoundingBoxAscent || 12) * 1.1 * scale + 2;
        const down = (m.actualBoundingBoxDescent || 4) * 1.1 * scale + 2;
        box.x = point.x - w;
        box.y = y - up;
        box.width = w * 2;
        box.height = up + down;
      },
      bounds: () => box,
    };
  },
};
