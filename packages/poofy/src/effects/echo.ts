import { createBox } from "../core/math";
import type { Effect } from "../core/types";

export interface EchoOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** ms between two copies. */
  every: number;
  /** ms a copy stays visible. */
  life: number;
  /** Copy size, where 1 is a 22 px tall pointer. */
  size: number;
  /** Opacity of the newest copy. */
  opacity: number;
}

interface Copy {
  x: number;
  y: number;
  age: number;
  live: boolean;
}

/** The classic arrow, tip at (0, 0), 22 px tall. Pairs of x, y. */
const ARROW = [0, 0, 0, 19, 5, 14.5, 8.5, 22, 12, 20.5, 8.6, 13.2, 15, 13.2] as const;
/** A pointer that moved less than this since the last copy leaves none. */
const STILL = 6;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const echo: Effect<EchoOptions> = {
  name: "echo",
  kind: "stream",
  defaults: { color: "currentColor", every: 45, life: 380, size: 0.9, opacity: 0.5 },
  cost: 20,
  create(point, o, env) {
    const color = env.color(o.color);
    // A ring of copies, made once: a frame never allocates a new one.
    const slots = Math.ceil(o.life / Math.max(o.every, 1)) + 1;
    const ring: Copy[] = Array.from({ length: slots }, () => ({
      x: 0,
      y: 0,
      age: 0,
      live: false,
    }));
    const box = createBox();
    let next = 0;
    let cx = point.x;
    let cy = point.y;
    let lx = Number.NaN;
    let ly = Number.NaN;
    let since = o.every;
    let ended = false;
    return {
      update(p) {
        cx = p.x;
        cy = p.y;
      },
      end() {
        ended = true;
      },
      step(dt) {
        since += dt;
        let alive = false;
        for (const c of ring) {
          if (!c.live) continue;
          c.age += dt;
          if (c.age >= o.life) c.live = false;
          else alive = true;
        }
        const moved = !(Math.hypot(cx - lx, cy - ly) < STILL);
        if (!ended && since >= o.every && moved) {
          since = 0;
          const c = ring[next] as Copy;
          next = (next + 1) % slots;
          c.x = cx;
          c.y = cy;
          c.age = 0;
          c.live = true;
          lx = cx;
          ly = cy;
          alive = true;
        }
        return !ended || alive;
      },
      draw(g) {
        box.reset();
        g.fillStyle = color;
        for (const c of ring) {
          if (!c.live) continue;
          const k = 1 - c.age / o.life;
          const s = o.size * (0.7 + 0.3 * k);
          g.globalAlpha = o.opacity * k;
          g.beginPath();
          g.moveTo(c.x, c.y);
          for (let i = 2; i < ARROW.length; i += 2)
            g.lineTo(c.x + (ARROW[i] ?? 0) * s, c.y + (ARROW[i + 1] ?? 0) * s);
          g.closePath();
          g.fill();
          box.add(c.x, c.y, 1);
          box.add(c.x + 15 * s, c.y + 22 * s, 1);
        }
      },
      bounds: () => box.rect(),
    };
  },
};
