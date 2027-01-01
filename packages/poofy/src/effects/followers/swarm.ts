import { clamp01, createBox } from "../../core/math";
import type { Effect } from "../../core/types";
import { bodies, FADE, frames, pull } from "./spring";

export interface SwarmOptions {
  /** CSS colors, used in turn. `var(--x)` and `currentColor` work. */
  colors: readonly string[];
  /** Number of dots. */
  count: number;
  /** Radius of a dot at rest in CSS px. It stretches with speed. */
  size: number;
  /** Mean orbit radius around the pointer in CSS px. */
  radius: number;
  /** How hard each dot pulls toward its place in orbit, 0 to 1. */
  stiffness: number;
  /** Share of velocity a dot keeps each frame, 0 to 1. Higher swings more. */
  damping: number;
}

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const swarm: Effect<SwarmOptions> = {
  name: "swarm",
  kind: "follower",
  defaults: {
    colors: ["#ec8fb0", "#efb45c", "#74c2a1", "#a596d8", "#82b5e0"],
    count: 5,
    size: 4,
    radius: 20,
    stiffness: 0.07,
    damping: 0.84,
  },
  cost: (o) => o.count,
  create(point, o, env) {
    const n = Math.max(1, Math.round(o.count));
    const b = bodies(n, point.x, point.y);
    const box = createBox();
    const colors =
      o.colors.length > 0 ? o.colors.map(env.color) : [env.color("currentColor")];
    // Each dot gets its own orbit, speed, direction and pull, so the group never moves as one.
    const angle: number[] = [];
    const orbit: number[] = [];
    const spin: number[] = [];
    const pullK: number[] = [];
    for (let i = 0; i < n; i++) {
      angle.push((i / n) * Math.PI * 2);
      orbit.push(o.radius * (0.7 + env.random() * 0.6));
      spin.push((0.03 + env.random() * 0.03) * (i % 2 ? 1 : -1));
      pullK.push(o.stiffness * (0.7 + env.random() * 0.7));
    }
    let tx = point.x;
    let ty = point.y;
    let fade = 0;
    let ended = false;
    return {
      update(p) {
        tx = p.x;
        ty = p.y;
      },
      end() {
        ended = true;
      },
      step(dt) {
        const f = frames(dt);
        fade = clamp01(fade + (ended ? -dt : dt) / FADE);
        for (let i = 0; i < n; i++) {
          const a = (angle[i] ?? 0) + (spin[i] ?? 0) * f;
          angle[i] = a;
          const r = orbit[i] ?? o.radius;
          // A flatter orbit reads as depth.
          pull(
            b,
            i,
            tx + Math.cos(a) * r,
            ty + Math.sin(a) * r * 0.8,
            pullK[i] ?? o.stiffness,
            o.damping,
            f,
          );
        }
        return !ended || fade > 0;
      },
      draw(g) {
        box.reset();
        g.globalAlpha = fade;
        for (let i = 0; i < n; i++) {
          const vx = b.vx[i] ?? 0;
          const vy = b.vy[i] ?? 0;
          // Stretch along the heading with speed, squash across it.
          const speed = Math.min(Math.hypot(vx, vy) / 12, 1);
          const rx = o.size * (1 + speed * 0.8);
          const ry = o.size * (1 - speed * 0.35);
          const x = b.x[i] ?? tx;
          const y = b.y[i] ?? ty;
          g.fillStyle = colors[i % colors.length] ?? "";
          g.beginPath();
          g.ellipse(x, y, rx, ry, Math.atan2(vy, vx), 0, Math.PI * 2);
          g.fill();
          box.add(x, y, rx + 1);
        }
      },
      bounds: () => box.rect(),
    };
  },
};
