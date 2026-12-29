import { clamp01, createBox, lerp } from "../core/math";
import type { Effect } from "../core/types";

export interface BubblesOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Largest bubble radius, in CSS px. */
  size: number;
  /** CSS px the pointer travels between two bubbles. */
  every: number;
  /** How far a bubble floats up, in CSS px. */
  rise: number;
  /** ms a bubble lives, ending in a pop. */
  life: number;
  /** Ring opacity. */
  opacity: number;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  sway: number;
  age: number;
}

/** The last share of a bubble's life is its pop: the ring widens and fades. */
const POP_AT = 0.82;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const bubbles: Effect<BubblesOptions> = {
  name: "bubbles",
  kind: "stream",
  defaults: {
    color: "currentColor",
    size: 5,
    every: 18,
    rise: 34,
    life: 760,
    opacity: 0.6,
  },
  cost: 20,
  create(point, o, env) {
    const color = env.color(o.color);
    const list: Bubble[] = [];
    const box = createBox();
    let last = point;
    let travelled = o.every;
    let ended = false;
    const blow = (x: number, y: number) =>
      list.push({
        x,
        y,
        r: o.size * (0.45 + env.random() * 0.55),
        sway: (env.random() - 0.5) * 12,
        age: 0,
      });
    blow(point.x, point.y);
    return {
      update(p) {
        travelled += Math.hypot(p.x - last.x, p.y - last.y);
        last = p;
        if (travelled >= o.every) {
          travelled = 0;
          blow(p.x, p.y);
        }
      },
      end() {
        ended = true;
      },
      step(dt) {
        for (const b of list) b.age += dt;
        while (list.length > 0 && (list[0]?.age ?? 0) >= o.life) list.shift();
        return !ended || list.length > 0;
      },
      draw(g) {
        box.reset();
        g.strokeStyle = color;
        g.lineWidth = 1.5;
        for (const b of list) {
          const t = clamp01(b.age / o.life);
          const k = 1 - (1 - t) * (1 - t);
          const x = b.x + b.sway * Math.sin(t * Math.PI);
          const y = b.y - o.rise * k;
          const popping = t > POP_AT;
          const p = popping ? (t - POP_AT) / (1 - POP_AT) : 0;
          const r = b.r * lerp(0.4, 1, clamp01(t * 4)) * (1 + p * 0.6);
          g.globalAlpha = o.opacity * (1 - p);
          g.beginPath();
          g.arc(x, y, r, 0, Math.PI * 2);
          g.stroke();
          box.add(x, y, r + 2);
        }
      },
      bounds: () => box.rect(),
    };
  },
};
