import { createBox } from "../core/math";
import type { Effect } from "../core/types";

export interface WakeOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** CSS px the pointer travels between two rings. */
  every: number;
  /** Ring radius at its widest, in CSS px. */
  size: number;
  /** How far a ring sits to the side of the path, in CSS px. */
  offset: number;
  /** ms a ring lives. */
  life: number;
  /** Ring opacity at the start. */
  opacity: number;
}

interface Ring {
  x: number;
  y: number;
  age: number;
}

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const wake: Effect<WakeOptions> = {
  name: "wake",
  kind: "stream",
  defaults: {
    color: "currentColor",
    every: 26,
    size: 14,
    offset: 6,
    life: 700,
    opacity: 0.8,
  },
  cost: 20,
  create(point, o, env) {
    const color = env.color(o.color);
    const list: Ring[] = [];
    const box = createBox();
    let lx = point.x;
    let ly = point.y;
    let travelled = 0;
    let side = 1;
    let ended = false;
    return {
      update(p) {
        const dx = p.x - lx;
        const dy = p.y - ly;
        const d = Math.hypot(dx, dy);
        travelled += d;
        lx = p.x;
        ly = p.y;
        if (travelled < o.every || d === 0) return;
        travelled = 0;
        // Left, then right, of the direction of travel, like steps.
        side = -side;
        list.push({
          x: p.x + (-dy / d) * o.offset * side,
          y: p.y + (dx / d) * o.offset * side,
          age: 0,
        });
      },
      end() {
        ended = true;
      },
      step(dt) {
        for (const r of list) r.age += dt;
        while (list.length > 0 && (list[0]?.age ?? 0) >= o.life) list.shift();
        return !ended || list.length > 0;
      },
      draw(g) {
        box.reset();
        g.strokeStyle = color;
        for (const r of list) {
          const t = r.age / o.life;
          const grow = 1 - (1 - t) ** 3;
          const rx = 2 + grow * (o.size - 2);
          g.globalAlpha = o.opacity * (1 - t);
          g.lineWidth = 2.2 * (1 - t) + 0.6;
          g.beginPath();
          // Flattened, as a ring on water seen at an angle.
          g.ellipse(r.x, r.y, rx, rx * 0.7, 0, 0, Math.PI * 2);
          g.stroke();
          box.add(r.x, r.y, rx + 3);
        }
      },
      bounds: () => box.rect(),
    };
  },
};
