import { clamp01, createBox } from "../../core/math";
import type { Effect } from "../../core/types";
import { FADE, frames } from "./spring";

export interface RopeOptions {
  /** CSS color. Default `currentColor`. */
  color: string;
  /** Number of links. */
  links: number;
  /** Length of one link, in CSS px. */
  link: number;
  /** Pull down on the rope, in CSS px per frame squared. */
  gravity: number;
  /** Radius of the bead at the end, in CSS px. */
  bead: number;
  /** Stroke width of the string, in CSS px. */
  width: number;
  /** Opacity of the string and the bead. */
  opacity: number;
}

/** Share of velocity a joint keeps each frame. */
const KEEP = 0.985;
/** Passes that pull the links back to length each step. More is stiffer. */
const PASSES = 6;

// Typed directly, not through defineEffect: the build then has no shared
// chunk for an identity function, which bundlers warn about.
export const rope: Effect<RopeOptions> = {
  name: "rope",
  kind: "follower",
  defaults: {
    color: "currentColor",
    links: 12,
    link: 5,
    gravity: 0.22,
    bead: 4.5,
    width: 2,
    opacity: 0.9,
  },
  cost: (o) => o.links,
  create(point, o, env) {
    const color = env.color(o.color);
    const n = Math.max(2, Math.round(o.links) + 1);
    // Verlet joints: position and last position, hanging straight down.
    const x = Array<number>(n).fill(point.x);
    const y = Array.from({ length: n }, (_, i) => point.y + i * o.link);
    const px = x.slice();
    const py = y.slice();
    const box = createBox();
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
        const keep = KEEP ** f;
        const fall = o.gravity * f * f;
        for (let i = 1; i < n; i++) {
          const cx = x[i] ?? 0;
          const cy = y[i] ?? 0;
          x[i] = cx + (cx - (px[i] ?? cx)) * keep;
          y[i] = cy + (cy - (py[i] ?? cy)) * keep + fall;
          px[i] = cx;
          py[i] = cy;
        }
        // The first joint sits on the pointer. It is not simulated.
        x[0] = tx;
        y[0] = ty;
        for (let k = 0; k < PASSES; k++) {
          for (let i = 1; i < n; i++) {
            const ax = x[i - 1] ?? 0;
            const ay = y[i - 1] ?? 0;
            const bx = x[i] ?? 0;
            const by = y[i] ?? 0;
            const dx = bx - ax;
            const dy = by - ay;
            const d = Math.hypot(dx, dy) || 1;
            const diff = (d - o.link) / d;
            // The pinned joint does not move, so its link moves the far end only.
            const share = i === 1 ? 1 : 0.5;
            if (i > 1) {
              x[i - 1] = ax + dx * diff * share;
              y[i - 1] = ay + dy * diff * share;
            }
            x[i] = bx - dx * diff * share;
            y[i] = by - dy * diff * share;
          }
        }
        // A fast pointer outruns the passes and stretches the string. Walk
        // from the pointer and put back any link that is too long, and move
        // the last position by the same amount, so the fix adds no speed.
        for (let i = 1; i < n; i++) {
          const ax = x[i - 1] ?? 0;
          const ay = y[i - 1] ?? 0;
          const dx = (x[i] ?? 0) - ax;
          const dy = (y[i] ?? 0) - ay;
          const d = Math.hypot(dx, dy);
          if (d <= o.link) continue;
          const nx = ax + (dx / d) * o.link;
          const ny = ay + (dy / d) * o.link;
          px[i] = (px[i] ?? 0) + nx - (x[i] ?? 0);
          py[i] = (py[i] ?? 0) + ny - (y[i] ?? 0);
          x[i] = nx;
          y[i] = ny;
        }
        return !ended || fade > 0;
      },
      draw(g) {
        box.reset();
        g.globalAlpha = o.opacity * fade;
        g.strokeStyle = color;
        g.fillStyle = color;
        g.lineWidth = o.width;
        g.lineCap = "round";
        g.lineJoin = "round";
        // One stroke through the midpoints, so the string curves and its
        // joints do not bead.
        g.beginPath();
        g.moveTo(x[0] ?? tx, y[0] ?? ty);
        for (let i = 1; i < n - 1; i++) {
          const cx = x[i] ?? 0;
          const cy = y[i] ?? 0;
          g.quadraticCurveTo(
            cx,
            cy,
            (cx + (x[i + 1] ?? cx)) / 2,
            (cy + (y[i + 1] ?? cy)) / 2,
          );
        }
        g.lineTo(x[n - 1] ?? 0, y[n - 1] ?? 0);
        g.stroke();
        for (let i = 0; i < n; i++) box.add(x[i] ?? 0, y[i] ?? 0, o.width + 1);
        const ex = x[n - 1] ?? 0;
        const ey = y[n - 1] ?? 0;
        g.beginPath();
        g.arc(ex, ey, o.bead, 0, Math.PI * 2);
        g.fill();
        box.add(ex, ey, o.bead + 1);
      },
      bounds: () => box.rect(),
    };
  },
};
