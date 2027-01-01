import { clamp01, createBox } from "../core/math";
import type { Effect } from "../core/types";

export interface StardustOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Largest star radius, in CSS px. */
  size: number;
  /** CSS px the pointer travels between two stars. */
  every: number;
  /** ms a star lives, on average. */
  life: number;
  /** Star opacity at its brightest. */
  opacity: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  age: number;
  life: number;
}

/** Pull down on each star, in CSS px per ms squared. */
const SINK = 0.00006;
/** Most stars one move may shed, so a fast flick cannot flood the list. */
const BURST = 8;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const stardust: Effect<StardustOptions> = {
  name: "stardust",
  kind: "stream",
  defaults: { color: "currentColor", size: 3.5, every: 6, life: 800, opacity: 0.9 },
  cost: 20,
  create(point, o, env) {
    const color = env.color(o.color);
    const list: Mote[] = [];
    const box = createBox();
    let lx = point.x;
    let ly = point.y;
    let carry = 0;
    let ended = false;
    const shed = (x: number, y: number) =>
      list.push({
        x: x + (env.random() - 0.5) * 6,
        y: y + (env.random() - 0.5) * 6,
        vx: (env.random() - 0.5) * 0.04,
        vy: (env.random() - 0.7) * 0.04,
        r: o.size * (0.5 + env.random() * 0.5),
        phase: env.random() * Math.PI * 2,
        age: 0,
        life: o.life * (0.6 + env.random() * 0.5),
      });
    shed(point.x, point.y);
    return {
      update(p) {
        const d = Math.hypot(p.x - lx, p.y - ly);
        carry += d;
        // Stars fall evenly along the path, not one per event, so a slow
        // move and a fast one leave the same density. A jump longer than
        // BURST stars spreads that many over its whole length.
        const due = Math.floor(carry / o.every);
        if (due > 0 && d > 0) {
          const count = Math.min(due, BURST);
          const gap = due > BURST ? d / count : o.every;
          const from = due > BURST ? 0 : carry - due * o.every;
          for (let i = 0; i < count; i++) {
            const t = clamp01(1 - (from + i * gap) / d);
            shed(lx + (p.x - lx) * t, ly + (p.y - ly) * t);
          }
          carry -= due * o.every;
        }
        lx = p.x;
        ly = p.y;
      },
      end() {
        ended = true;
      },
      step(dt) {
        // Lives differ, so the dead are dropped in place, not from the front.
        let keep = 0;
        for (let i = 0; i < list.length; i++) {
          const m = list[i];
          if (!m) continue;
          m.age += dt;
          if (m.age >= m.life) continue;
          m.vy += SINK * dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          list[keep++] = m;
        }
        list.length = keep;
        return !ended || keep > 0;
      },
      draw(g) {
        box.reset();
        g.fillStyle = color;
        for (const m of list) {
          const k = 1 - m.age / m.life;
          const r = m.r * (0.55 + 0.45 * k);
          g.globalAlpha = o.opacity * k * (0.7 + 0.3 * Math.sin(m.phase + m.age / 60));
          // A four-point star, the shape sparkle draws.
          g.beginPath();
          g.moveTo(m.x, m.y - r);
          g.quadraticCurveTo(m.x, m.y, m.x + r, m.y);
          g.quadraticCurveTo(m.x, m.y, m.x, m.y + r);
          g.quadraticCurveTo(m.x, m.y, m.x - r, m.y);
          g.quadraticCurveTo(m.x, m.y, m.x, m.y - r);
          g.fill();
          box.add(m.x, m.y, r + 1);
        }
      },
      bounds: () => box.rect(),
    };
  },
};
