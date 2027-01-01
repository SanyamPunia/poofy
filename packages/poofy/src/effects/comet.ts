import { clamp01, createBox } from "../core/math";
import type { Effect } from "../core/types";

export interface CometOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Tail width at the head, in CSS px. The tail thins to nothing. */
  width: number;
  /** ms a point of the tail stays visible. */
  life: number;
  /** Radius of the glow around the head, in CSS px. */
  glow: number;
  /** Opacity of the head. */
  opacity: number;
}

interface Dot {
  x: number;
  y: number;
  age: number;
}

/** ms the head takes to go out after the gesture ends. */
const OUT = 220;
/** The glow is three soft rings, so a frame builds no gradient object. */
const RINGS = [1, 0.62, 0.34] as const;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const comet: Effect<CometOptions> = {
  name: "comet",
  kind: "stream",
  defaults: { color: "currentColor", width: 7, life: 420, glow: 12, opacity: 0.9 },
  cost: 20,
  create(point, o, env) {
    const color = env.color(o.color);
    const dots: Dot[] = [{ x: point.x, y: point.y, age: 0 }];
    const box = createBox();
    const left: number[] = [];
    const right: number[] = [];
    let hx = point.x;
    let hy = point.y;
    let head = 1;
    let ended = false;
    return {
      update(p) {
        hx = p.x;
        hy = p.y;
        dots.push({ x: p.x, y: p.y, age: 0 });
      },
      end() {
        ended = true;
      },
      step(dt) {
        for (const d of dots) d.age += dt;
        while (dots.length > 0 && (dots[0]?.age ?? 0) >= o.life) dots.shift();
        if (ended) head = clamp01(head - dt / OUT);
        return !ended || dots.length > 0 || head > 0;
      },
      draw(g) {
        box.reset();
        g.fillStyle = color;
        const n = dots.length;
        if (n > 1) {
          // One filled ribbon, as trail draws it, so joints do not bead. The
          // width falls with the square of age, so the tail stays thin and
          // the part near the head stays full.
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
            const k = Math.max(1 - d.age / o.life, 0);
            const half = (o.width / 2) * k * k;
            left.push(d.x + nx * half, d.y + ny * half);
            right.push(d.x - nx * half, d.y - ny * half);
            box.add(d.x, d.y, half + 1);
          }
          g.globalAlpha = o.opacity * 0.7;
          g.beginPath();
          g.moveTo(left[0] ?? 0, left[1] ?? 0);
          for (let i = 2; i < left.length; i += 2)
            g.lineTo(left[i] ?? 0, left[i + 1] ?? 0);
          for (let i = right.length - 2; i >= 0; i -= 2)
            g.lineTo(right[i] ?? 0, right[i + 1] ?? 0);
          g.closePath();
          g.fill();
        }
        if (head <= 0) return;
        for (const s of RINGS) {
          g.globalAlpha = o.opacity * head * 0.18;
          g.beginPath();
          g.arc(hx, hy, o.glow * s * (0.6 + 0.4 * head), 0, Math.PI * 2);
          g.fill();
        }
        g.globalAlpha = o.opacity * head;
        g.beginPath();
        g.arc(hx, hy, (o.width / 2) * (0.5 + 0.5 * head), 0, Math.PI * 2);
        g.fill();
        // The glow or the head dot, whichever reaches further.
        box.add(hx, hy, Math.max(o.glow, o.width / 2) + 1);
      },
      bounds: () => box.rect(),
    };
  },
};
