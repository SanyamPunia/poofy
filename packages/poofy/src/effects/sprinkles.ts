import { createBox } from "../core/math";
import type { Effect } from "../core/types";

export interface SprinklesOptions {
  /** CSS colors, used in turn. `var(--x)` and `currentColor` work. */
  colors: readonly string[];
  /** Width of a bit, in CSS px. Its length is one and a half times that. */
  size: number;
  /** CSS px the pointer travels between two bits. */
  every: number;
  /** Pull down on each bit, in CSS px per frame squared. */
  gravity: number;
  /** ms a bit lives, on average. */
  life: number;
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  rot: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  color: string;
  age: number;
  life: number;
}

/** Frame length the motion constants are tuned at. */
const FRAME = 1000 / 60;
/** Share of the pointer's step a new bit takes on, so a fast move throws. */
const THROW = 0.12;
/** Most bits one move may drop, so a fast flick cannot flood the list. */
const BURST = 6;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const sprinkles: Effect<SprinklesOptions> = {
  name: "sprinkles",
  kind: "stream",
  defaults: {
    colors: ["#ec8fb0", "#efb45c", "#74c2a1", "#a596d8", "#82b5e0"],
    size: 4,
    every: 10,
    gravity: 0.09,
    life: 1100,
  },
  cost: 20,
  create(point, o, env) {
    const colors = (o.colors.length > 0 ? o.colors : ["currentColor"]).map(env.color);
    const list: Bit[] = [];
    const box = createBox();
    let lx = point.x;
    let ly = point.y;
    let carry = 0;
    let turn = 0;
    let ended = false;
    const drop = (x: number, y: number, dx: number, dy: number) =>
      list.push({
        x,
        y,
        vx: dx * THROW + (env.random() - 0.5) * 2.4,
        vy: dy * THROW - (0.6 + env.random() * 1.6),
        w: o.size * (0.7 + env.random() * 0.4),
        rot: env.random() * Math.PI * 2,
        spin: (env.random() - 0.5) * 0.4,
        flip: env.random() * Math.PI * 2,
        flipSpeed: 0.08 + env.random() * 0.12,
        // `colors` is never empty, so the index is always in range.
        color: colors[turn++ % colors.length] as string,
        age: 0,
        life: o.life * (0.8 + env.random() * 0.4),
      });
    return {
      update(p) {
        const dx = p.x - lx;
        const dy = p.y - ly;
        carry += Math.hypot(dx, dy);
        let dropped = 0;
        while (carry >= o.every && dropped < BURST) {
          carry -= o.every;
          drop(p.x, p.y, dx, dy);
          dropped++;
        }
        if (dropped === BURST) carry = 0;
        lx = p.x;
        ly = p.y;
      },
      end() {
        ended = true;
      },
      step(dt) {
        const f = Math.min(dt / FRAME, 3);
        const airX = 0.96 ** f;
        const airY = 0.975 ** f;
        // Lives differ, so the dead are dropped in place, not from the front.
        let keep = 0;
        for (let i = 0; i < list.length; i++) {
          const b = list[i];
          if (!b) continue;
          b.age += dt;
          if (b.age >= b.life) continue;
          b.vy += o.gravity * f;
          b.vx *= airX;
          b.vy *= airY;
          b.x += b.vx * f;
          b.y += b.vy * f;
          b.rot += b.spin * f;
          b.flip += b.flipSpeed * f;
          list[keep++] = b;
        }
        list.length = keep;
        return !ended || keep > 0;
      },
      draw(g) {
        box.reset();
        for (const b of list) {
          const t = b.age / b.life;
          const h = b.w * 1.5;
          g.globalAlpha = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
          g.fillStyle = b.color;
          g.save();
          g.translate(b.x, b.y);
          g.rotate(b.rot);
          // A flat bit seen turning over: its length folds with the cosine.
          g.scale(1, Math.cos(b.flip));
          g.fillRect(-b.w / 2, -h / 2, b.w, h);
          g.restore();
          box.add(b.x, b.y, h / 2 + b.w / 2 + 1);
        }
      },
      bounds: () => box.rect(),
    };
  },
};
