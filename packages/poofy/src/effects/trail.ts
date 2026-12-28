import { createBox } from "../core/math";
import type { Effect } from "../core/types";

export interface TrailOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Stroke width at the head, in CSS px. The tail thins to nothing. */
  width: number;
  /** ms a point stays visible. */
  life: number;
  /** Opacity at the head. */
  opacity: number;
}

interface Dot {
  x: number;
  y: number;
  age: number;
}

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const trail: Effect<TrailOptions> = {
  name: "trail",
  kind: "stream",
  defaults: { color: "currentColor", width: 3, life: 280, opacity: 0.6 },
  cost: 20,
  create(point, o, env) {
    const color = env.color(o.color);
    const dots: Dot[] = [{ x: point.x, y: point.y, age: 0 }];
    const box = createBox();
    // Kept across frames, so a long trail does not regrow two arrays each frame.
    const left: number[] = [];
    const right: number[] = [];
    let ended = false;
    return {
      update(p) {
        dots.push({ x: p.x, y: p.y, age: 0 });
      },
      end() {
        ended = true;
      },
      step(dt) {
        for (const d of dots) d.age += dt;
        while (dots.length > 0 && (dots[0]?.age ?? 0) >= o.life) dots.shift();
        return !ended || dots.length > 0;
      },
      draw(g) {
        box.reset();
        const n = dots.length;
        if (n === 0) return;
        // One filled ribbon, not a stroke per segment. Separate segments overlap
        // at each joint and paint dark beads along a translucent line.
        left.length = 0;
        right.length = 0;
        for (let i = 0; i < n; i++) {
          const d = dots[i];
          if (!d) continue;
          const prev = dots[Math.max(i - 1, 0)] ?? d;
          const next = dots[Math.min(i + 1, n - 1)] ?? d;
          let nx = -(next.y - prev.y);
          let ny = next.x - prev.x;
          const len = Math.hypot(nx, ny) || 1;
          nx /= len;
          ny /= len;
          // Fresher points are wider, so the line tapers into the past.
          const half = (o.width / 2) * Math.max(1 - d.age / o.life, 0);
          left.push(d.x + nx * half, d.y + ny * half);
          right.push(d.x - nx * half, d.y - ny * half);
          box.add(d.x, d.y, half + 1);
        }
        g.globalAlpha = o.opacity;
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(left[0] ?? 0, left[1] ?? 0);
        for (let i = 2; i < left.length; i += 2) g.lineTo(left[i] ?? 0, left[i + 1] ?? 0);
        for (let i = right.length - 2; i >= 0; i -= 2)
          g.lineTo(right[i] ?? 0, right[i + 1] ?? 0);
        g.closePath();
        g.fill();
      },
      bounds: () => box.rect(),
    };
  },
};
