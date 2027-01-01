import { createBox } from "../core/math";
import type { Effect } from "../core/types";

export interface PrismOptions {
  /** Stroke width of a fast move, in CSS px. A slow move draws a quarter of it. */
  width: number;
  /** ms a point stays visible. */
  life: number;
  /** Degrees the hue turns from one point to the next. */
  spin: number;
  /** Saturation of every hue, 0 to 100. */
  saturation: number;
  /** Lightness of every hue, 0 to 100. */
  lightness: number;
}

interface Dot {
  x: number;
  y: number;
  w: number;
  color: string;
  age: number;
}

/** Speed in CSS px per ms at which the stroke is at its widest. */
const FAST = 1.2;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const prism: Effect<PrismOptions> = {
  name: "prism",
  kind: "stream",
  defaults: { width: 9, life: 380, spin: 4, saturation: 75, lightness: 64 },
  cost: 20,
  create(point, o, env) {
    const dots: Dot[] = [];
    const box = createBox();
    let hue = env.random() * 360;
    let clock = 0;
    let at = 0;
    let ended = false;
    // The color string is built when the point is added, never in a frame.
    const add = (x: number, y: number, w: number) => {
      hue = (hue + o.spin) % 360;
      dots.push({
        x,
        y,
        w,
        color: `hsl(${hue} ${o.saturation}% ${o.lightness}%)`,
        age: 0,
      });
    };
    add(point.x, point.y, o.width / 4);
    return {
      update(p) {
        const last = dots[dots.length - 1];
        const d = last ? Math.hypot(p.x - last.x, p.y - last.y) : 0;
        if (d < 0.5) return;
        // Several moves can land in one frame, so the time gap has a floor.
        const speed = d / Math.max(clock - at, 8);
        at = clock;
        add(p.x, p.y, o.width * Math.max(Math.min(speed / FAST, 1), 0.25));
      },
      end() {
        ended = true;
      },
      step(dt) {
        clock += dt;
        for (const d of dots) d.age += dt;
        while (dots.length > 0 && (dots[0]?.age ?? 0) >= o.life) dots.shift();
        return !ended || dots.length > 0;
      },
      draw(g) {
        box.reset();
        // Opaque segments with round caps: each one is a new hue, and the
        // caps meet without a darker bead because nothing is translucent.
        g.globalAlpha = 1;
        g.lineCap = "round";
        for (let i = 1; i < dots.length; i++) {
          const a = dots[i - 1];
          const b = dots[i];
          if (!a || !b) continue;
          const w = b.w * Math.max(1 - b.age / o.life, 0);
          g.strokeStyle = b.color;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
          box.add(b.x, b.y, w / 2 + 1);
          box.add(a.x, a.y, w / 2 + 1);
        }
      },
      bounds: () => box.rect(),
    };
  },
};
