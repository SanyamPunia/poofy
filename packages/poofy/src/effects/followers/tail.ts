import { clamp01, createBox } from "../../core/math";
import type { Effect } from "../../core/types";
import { bodies, FADE, frames, pull } from "./spring";

export interface TailOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Number of joints. More makes a longer, smoother tail. */
  joints: number;
  /** Width at the pointer, in CSS px. The tail thins to a point. */
  width: number;
  /** How hard each joint pulls toward the one ahead, 0 to 1. */
  stiffness: number;
  /** Share of velocity a joint keeps each frame, 0 to 1. Higher swings more. */
  damping: number;
  /** Opacity of the tail. */
  opacity: number;
}

/** Longest gap between two joints, in CSS px. */
const LINK = 7;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const tail: Effect<TailOptions> = {
  name: "tail",
  kind: "follower",
  defaults: {
    color: "currentColor",
    joints: 24,
    width: 9,
    stiffness: 0.45,
    damping: 0.5,
    opacity: 0.85,
  },
  cost: (o) => o.joints,
  create(point, o, env) {
    const color = env.color(o.color);
    const n = Math.max(2, Math.round(o.joints));
    const b = bodies(n, point.x, point.y);
    const box = createBox();
    // Kept across frames, so a draw does not regrow two arrays.
    const left: number[] = [];
    const right: number[] = [];
    // The head is looser than the joints, so the tail lags the pointer a little.
    const head = o.stiffness * 0.78;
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
        pull(b, 0, tx, ty, head, Math.min(o.damping * 1.2, 1), f);
        for (let i = 1; i < n; i++) {
          pull(b, i, b.x[i - 1] ?? tx, b.y[i - 1] ?? ty, o.stiffness, o.damping, f);
          // Springs have no rest length, so a fast pointer would stretch the
          // tail without end. A joint stays within LINK of the one ahead.
          const ax = b.x[i - 1] ?? tx;
          const ay = b.y[i - 1] ?? ty;
          const dx = (b.x[i] ?? ax) - ax;
          const dy = (b.y[i] ?? ay) - ay;
          const d = Math.hypot(dx, dy);
          if (d > LINK) {
            b.x[i] = ax + (dx / d) * LINK;
            b.y[i] = ay + (dy / d) * LINK;
          }
        }
        return !ended || fade > 0;
      },
      draw(g) {
        box.reset();
        // One filled ribbon, as trail draws it, so joints do not bead.
        left.length = 0;
        right.length = 0;
        for (let i = 0; i < n; i++) {
          const x = b.x[i] ?? tx;
          const y = b.y[i] ?? ty;
          const px = b.x[Math.max(i - 1, 0)] ?? x;
          const py = b.y[Math.max(i - 1, 0)] ?? y;
          const nx2 = b.x[Math.min(i + 1, n - 1)] ?? x;
          const ny2 = b.y[Math.min(i + 1, n - 1)] ?? y;
          let nx = -(ny2 - py);
          let ny = nx2 - px;
          const len = Math.hypot(nx, ny) || 1;
          nx /= len;
          ny /= len;
          const half = (o.width / 2) * (1 - i / (n - 1));
          left.push(x + nx * half, y + ny * half);
          right.push(x - nx * half, y - ny * half);
          box.add(x, y, half + 1);
        }
        g.globalAlpha = o.opacity * fade;
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(left[0] ?? 0, left[1] ?? 0);
        for (let i = 2; i < left.length; i += 2) g.lineTo(left[i] ?? 0, left[i + 1] ?? 0);
        for (let i = right.length - 2; i >= 0; i -= 2)
          g.lineTo(right[i] ?? 0, right[i + 1] ?? 0);
        g.closePath();
        g.fill();
        // A round cap at the pointer end, so the tail does not start square.
        g.beginPath();
        g.arc(b.x[0] ?? tx, b.y[0] ?? ty, o.width / 2, 0, Math.PI * 2);
        g.fill();
        box.add(b.x[0] ?? tx, b.y[0] ?? ty, o.width / 2 + 1);
      },
      bounds: () => box.rect(),
    };
  },
};
