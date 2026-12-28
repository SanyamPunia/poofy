import { defineEffect, type Effect, type TriggerPoint } from "poofy";

export interface Counts {
  create: number;
  update: number;
  end: number;
}

/**
 * A plain stream for the trigger grid: a fading dot at each point, plus
 * counts. Playground only. Phase 4 adds the real stream effects.
 */
export function probe(counts: Counts, onChange: () => void): Effect<object> {
  return defineEffect<object>({
    name: "probe",
    kind: "stream",
    defaults: {},
    cost: 1,
    create(first) {
      counts.create++;
      onChange();
      const dots: { p: TriggerPoint; age: number }[] = [{ p: first, age: 0 }];
      let ended = false;
      const box = { x: 0, y: 0, width: 0, height: 0 };
      return {
        update(p) {
          counts.update++;
          onChange();
          dots.push({ p, age: 0 });
        },
        end() {
          counts.end++;
          onChange();
          ended = true;
        },
        step(dt) {
          for (const d of dots) d.age += dt;
          while (dots.length > 0 && (dots[0]?.age ?? 0) > 400) dots.shift();
          return !ended || dots.length > 0;
        },
        draw(g) {
          let minX = Number.POSITIVE_INFINITY;
          let minY = Number.POSITIVE_INFINITY;
          let maxX = Number.NEGATIVE_INFINITY;
          let maxY = Number.NEGATIVE_INFINITY;
          for (const { p, age } of dots) {
            const r = 3 + 6 * (p.progress ?? 0);
            g.globalAlpha = 1 - age / 400;
            g.fillStyle = "#6366f1";
            g.beginPath();
            g.arc(p.x, p.y, r, 0, Math.PI * 2);
            g.fill();
            minX = Math.min(minX, p.x - r);
            minY = Math.min(minY, p.y - r);
            maxX = Math.max(maxX, p.x + r);
            maxY = Math.max(maxY, p.y + r);
          }
          Object.assign(box, {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY,
          });
        },
        bounds: () => box,
      };
    },
  });
}
