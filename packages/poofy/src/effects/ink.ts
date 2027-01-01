import { createBox } from "../core/math";
import type { Effect } from "../core/types";

export interface InkOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Stroke width of a slow move, in CSS px. A fast move thins to a fifth of it. */
  width: number;
  /** ms the ink takes to dry away. */
  life: number;
  /** Ink opacity. */
  opacity: number;
}

interface Dab {
  x: number;
  y: number;
  /** Width when laid down. */
  w: number;
  age: number;
}

/** Speed in CSS px per ms at which the stroke is at its thinnest. */
const FAST = 1.6;
/** Share of the gap to the target width closed per point, so width changes ease. */
const EASE = 0.35;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const ink: Effect<InkOptions> = {
  name: "ink",
  kind: "stream",
  defaults: { color: "currentColor", width: 8, life: 900, opacity: 0.9 },
  cost: 20,
  create(point, o, env) {
    const color = env.color(o.color);
    let w = o.width * 0.6;
    const dabs: Dab[] = [{ x: point.x, y: point.y, w, age: 0 }];
    const box = createBox();
    // The instance keeps its own clock, since points carry no time.
    let clock = 0;
    let at = 0;
    let ended = false;
    return {
      update(p) {
        const last = dabs[dabs.length - 1];
        const d = last ? Math.hypot(p.x - last.x, p.y - last.y) : 0;
        if (d < 0.5) return;
        // Several moves can land in one frame, so the time gap has a floor.
        const speed = d / Math.max(clock - at, 8);
        at = clock;
        const target = o.width * Math.max(1 - speed / FAST, 0.2);
        w += (target - w) * EASE;
        dabs.push({ x: p.x, y: p.y, w, age: 0 });
      },
      end() {
        ended = true;
      },
      step(dt) {
        clock += dt;
        for (const d of dabs) d.age += dt;
        while (dabs.length > 0 && (dabs[0]?.age ?? 0) >= o.life) dabs.shift();
        return !ended || dabs.length > 0;
      },
      draw(g) {
        box.reset();
        const n = dabs.length;
        if (n === 0) return;
        g.globalAlpha = o.opacity;
        g.fillStyle = color;
        // One path of quads and round caps, filled once, so overlaps at the
        // joints do not paint darker. Every subpath winds the same way, so
        // the nonzero rule leaves no holes where they overlap.
        g.beginPath();
        for (let i = 0; i < n; i++) {
          const b = dabs[i];
          if (!b) continue;
          const rb = (b.w / 2) * Math.max(1 - b.age / o.life, 0);
          g.moveTo(b.x + rb, b.y);
          g.arc(b.x, b.y, rb, 0, Math.PI * 2, true);
          box.add(b.x, b.y, rb + 1);
          const a = dabs[i - 1];
          if (!a) continue;
          const ra = (a.w / 2) * Math.max(1 - a.age / o.life, 0);
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          g.moveTo(a.x + nx * ra, a.y + ny * ra);
          g.lineTo(b.x + nx * rb, b.y + ny * rb);
          g.lineTo(b.x - nx * rb, b.y - ny * rb);
          g.lineTo(a.x - nx * ra, a.y - ny * ra);
          g.closePath();
        }
        g.fill();
      },
      bounds: () => box.rect(),
    };
  },
};
