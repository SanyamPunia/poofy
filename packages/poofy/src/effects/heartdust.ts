import { clamp01, createBox } from "../core/math";
import type { Effect } from "../core/types";

export interface HeartdustOptions {
  /** CSS colors, used in turn. */
  colors: readonly string[];
  /** Heart width, in CSS px. */
  size: number;
  /** CSS px the pointer travels between two hearts. */
  every: number;
  /** How far a heart floats up, in CSS px. */
  rise: number;
  /** How far a heart sways sideways, in CSS px. */
  sway: number;
  /** ms a heart lives. */
  life: number;
}

interface Heart {
  x: number;
  y: number;
  size: number;
  phase: number;
  color: string;
  age: number;
}

/** A heart of width `s` centred on x, y, the same shape hearts draws. */
function heart(g: CanvasRenderingContext2D, s: number): void {
  const h = s / 2;
  g.beginPath();
  g.moveTo(0, h * 0.9);
  g.bezierCurveTo(-h * 1.1, h * 0.1, -h, -h * 0.9, 0, -h * 0.35);
  g.bezierCurveTo(h, -h * 0.9, h * 1.1, h * 0.1, 0, h * 0.9);
  g.closePath();
  g.fill();
}

/** Grows past full size, then settles, over the first share of a heart's life. */
const POP_END = 0.14;
const pop = (t: number): number =>
  t < POP_END ? Math.sin((t / POP_END) * Math.PI * 0.62) / Math.sin(Math.PI * 0.62) : 1;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const heartdust: Effect<HeartdustOptions> = {
  name: "heartdust",
  kind: "stream",
  defaults: {
    colors: ["#ec6f8e", "#f49ab0"],
    size: 11,
    every: 34,
    rise: 44,
    sway: 6,
    life: 1300,
  },
  cost: 20,
  create(point, o, env) {
    const colors = (o.colors.length > 0 ? o.colors : ["currentColor"]).map(env.color);
    const list: Heart[] = [];
    const box = createBox();
    let lx = point.x;
    let ly = point.y;
    let travelled = o.every;
    let turn = 0;
    let ended = false;
    const drop = (x: number, y: number) =>
      list.push({
        x,
        y,
        size: o.size * (0.7 + env.random() * 0.3),
        phase: env.random() * Math.PI * 2,
        // `colors` is never empty, so the index is always in range.
        color: colors[turn++ % colors.length] as string,
        age: 0,
      });
    return {
      update(p) {
        travelled += Math.hypot(p.x - lx, p.y - ly);
        lx = p.x;
        ly = p.y;
        if (travelled < o.every) return;
        travelled = 0;
        drop(p.x, p.y);
      },
      end() {
        ended = true;
      },
      step(dt) {
        for (const h of list) h.age += dt;
        while (list.length > 0 && (list[0]?.age ?? 0) >= o.life) list.shift();
        return !ended || list.length > 0;
      },
      draw(g) {
        box.reset();
        for (const h of list) {
          const t = clamp01(h.age / o.life);
          const k = 1 - (1 - t) * (1 - t);
          const wave = Math.sin(h.phase + h.age / 260);
          const x = h.x + wave * o.sway;
          const y = h.y - o.rise * k;
          const s = h.size * pop(t) * (1 - t * 0.3);
          g.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
          g.fillStyle = h.color;
          g.save();
          g.translate(x, y);
          g.rotate(wave * 0.25);
          heart(g, s);
          g.restore();
          box.add(x, y, s + 2);
        }
      },
      bounds: () => box.rect(),
    };
  },
};
