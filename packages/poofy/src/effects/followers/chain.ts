import { clamp01, createBox } from "../../core/math";
import type { Effect } from "../../core/types";
import { bodies, FADE, frames, pull } from "./spring";

export interface ChainOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Number of dots. */
  count: number;
  /** Radius of the head dot in CSS px. The tail shrinks to a third of it. */
  size: number;
  /** How hard each dot pulls toward the one ahead, 0 to 1. */
  stiffness: number;
  /** Share of velocity a dot keeps each frame, 0 to 1. Higher swings more. */
  damping: number;
  /** Opacity of the head dot. The tail fades. */
  opacity: number;
}

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const chain: Effect<ChainOptions> = {
  name: "chain",
  kind: "follower",
  defaults: {
    color: "currentColor",
    count: 9,
    size: 6,
    stiffness: 0.12,
    damping: 0.74,
    opacity: 0.9,
  },
  cost: (o) => o.count,
  create(point, o, env) {
    const color = env.color(o.color);
    const n = Math.max(1, Math.round(o.count));
    const b = bodies(n, point.x, point.y);
    const box = createBox();
    // The head pulls harder than the links, so it keeps up with the pointer.
    const head = Math.min(o.stiffness * 1.5, 1);
    let tx = point.x;
    let ty = point.y;
    let fade = 0;
    let ended = false;
    return {
      update(p) {
        tx = p.x;
        ty = p.y;
      },
      end() {
        ended = true;
      },
      step(dt) {
        const f = frames(dt);
        fade = clamp01(fade + (ended ? -dt : dt) / FADE);
        pull(b, 0, tx, ty, head, o.damping, f);
        for (let i = 1; i < n; i++) {
          pull(b, i, b.x[i - 1] ?? tx, b.y[i - 1] ?? ty, o.stiffness, o.damping, f);
        }
        return !ended || fade > 0;
      },
      draw(g) {
        box.reset();
        g.fillStyle = color;
        // Tail first, so the head paints on top.
        for (let i = n - 1; i >= 0; i--) {
          const t = n > 1 ? i / (n - 1) : 0;
          const r = o.size * (1 - t * 0.65);
          const x = b.x[i] ?? tx;
          const y = b.y[i] ?? ty;
          g.globalAlpha = o.opacity * fade * (1 - t * 0.7);
          g.beginPath();
          g.arc(x, y, r, 0, Math.PI * 2);
          g.fill();
          box.add(x, y, r + 1);
        }
      },
      bounds: () => box.rect(),
    };
  },
};
