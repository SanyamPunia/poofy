import { describe, expect, test } from "vitest";
import { createRandom } from "../src/core/random";
import type { Effect, Env, Instance, Rect, TriggerPoint } from "../src/core/types";
import { bubbles } from "../src/effects/bubbles";
import { burst } from "../src/effects/burst";
import { charge } from "../src/effects/charge";
import { confetti } from "../src/effects/confetti";
import { hearts } from "../src/effects/hearts";
import { poof } from "../src/effects/poof";
import { pop } from "../src/effects/pop";
import { ripple } from "../src/effects/ripple";
import { sparkle } from "../src/effects/sparkle";
import { trail } from "../src/effects/trail";

const W = 400;
const ORIGIN = { x: 200, y: 200 };
const FRAME = 16;
const MAX_FRAMES = 400;

function surface() {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = W;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) throw new Error("no 2d context");
  return g;
}

function env(seed = 1): Env {
  return {
    random: createRandom(seed),
    color: (c) => (c === "currentColor" ? "#000000" : c),
    dpr: 1,
  };
}

const at = (x: number, y: number, extra: Partial<TriggerPoint> = {}): TriggerPoint => ({
  x,
  y,
  trigger: "click",
  pointerType: "mouse",
  ...extra,
});

/** Drives an instance the way its trigger would. Streams get a path, then an end. */
function drive(kind: "burst" | "stream", instance: Instance, frame: number): void {
  if (kind === "burst") return;
  if (frame < 30) {
    instance.update?.(
      at(ORIGIN.x + frame * 4, ORIGIN.y + frame * 2, { progress: frame / 30 }),
    );
  } else if (frame === 30) {
    instance.end?.(at(ORIGIN.x + 120, ORIGIN.y + 60, { progress: 1 }));
  }
}

interface Run {
  frames: number;
  painted: number;
  outside: { frame: number; x: number; y: number; bounds: Rect }[];
  snapshot: number[];
}

/** Steps an effect to its end, drawing each frame on a clean canvas. */
function run<O>(effect: Effect<O>, seed = 1, options: Partial<O> = {}): Run {
  const g = surface();
  const instance = effect.create(
    at(ORIGIN.x, ORIGIN.y, { progress: 0 }),
    { ...effect.defaults, ...options },
    env(seed),
  );
  const result: Run = { frames: 0, painted: 0, outside: [], snapshot: [] };
  for (let frame = 0; frame < MAX_FRAMES; frame++) {
    drive(effect.kind, instance, frame);
    if (!instance.step(FRAME)) break;
    result.frames++;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, W);
    g.save();
    instance.draw(g);
    g.restore();
    const b = instance.bounds();
    const data = g.getImageData(0, 0, W, W).data;
    let paintedThisFrame = 0;
    for (let i = 3; i < data.length; i += 4) {
      if ((data[i] ?? 0) === 0) continue;
      paintedThisFrame++;
      const x = ((i - 3) / 4) % W;
      const y = Math.floor((i - 3) / 4 / W);
      // The stage clears bounds plus 2px, so that is the contract.
      if (x < b.x - 2 || x > b.x + b.width + 2 || y < b.y - 2 || y > b.y + b.height + 2) {
        if (result.outside.length < 3)
          result.outside.push({ frame, x, y, bounds: { ...b } });
      }
    }
    if (paintedThisFrame > 0) result.painted++;
    if (frame === 6) result.snapshot = Array.from(data);
  }
  return result;
}

const ALL = [
  confetti,
  ripple,
  sparkle,
  pop,
  trail,
  charge,
  poof,
  burst,
  hearts,
  bubbles,
] as Effect<unknown>[];

describe.each(ALL.map((e) => [e.name, e] as const))(
  "%s: effect contract",
  (_, effect) => {
    const result = run(effect);

    test("paints only inside its bounds", () => {
      expect(result.outside).toEqual([]);
    });

    test("paints on most of its frames", () => {
      expect(result.painted).toBeGreaterThan(result.frames * 0.6);
    });

    test("finishes on its own", () => {
      expect(result.frames).toBeGreaterThan(5);
      expect(result.frames).toBeLessThan(MAX_FRAMES);
    });

    test("the same seed draws the same frame", () => {
      expect(run(effect).snapshot).toEqual(result.snapshot);
    });
  },
);

function paintedAt<O>(effect: Effect<O>, frames: number, point = at(200, 200)) {
  const g = surface();
  const instance = effect.create(point, effect.defaults, env());
  for (let i = 0; i < frames; i++) instance.step(FRAME);
  instance.draw(g);
  return g.getImageData(0, 0, W, W).data;
}

function extent(data: Uint8ClampedArray): number {
  let far = 0;
  for (let i = 3; i < data.length; i += 4) {
    if ((data[i] ?? 0) < 30) continue;
    const x = ((i - 3) / 4) % W;
    const y = Math.floor((i - 3) / 4 / W);
    far = Math.max(far, Math.hypot(x - 200, y - 200));
  }
  return far;
}

const count = (data: Uint8ClampedArray) => {
  let n = 0;
  for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 0) > 0) n++;
  return n;
};

test("confetti and sparkle stay in bounds when minDistance passes maxDistance", () => {
  expect(run(confetti, 1, { minDistance: 54, maxDistance: 10 }).outside).toEqual([]);
  expect(run(sparkle, 1, { minDistance: 54, maxDistance: 10 }).outside).toEqual([]);
});

test("ripple: the ring grows", () => {
  const early = extent(paintedAt(ripple, 2));
  const late = extent(paintedAt(ripple, 12));
  expect(late).toBeGreaterThan(early + 5);
  expect(late).toBeLessThanOrEqual(ripple.defaults.radius + ripple.defaults.width + 1);
});

test("sparkle: stars travel outward", () => {
  const early = extent(paintedAt(sparkle, 3));
  const late = extent(paintedAt(sparkle, 15));
  expect(late).toBeGreaterThan(early);
});

test("pop: the text rises", () => {
  const top = (data: Uint8ClampedArray) => {
    for (let i = 3; i < data.length; i += 4)
      if ((data[i] ?? 0) > 0) return Math.floor((i - 3) / 4 / W);
    return W;
  };
  const early = top(paintedAt(pop, 1));
  const late = top(paintedAt(pop, 20));
  expect(late).toBeLessThan(early - 10);
});

test("trail: fades out after the gesture ends", () => {
  const instance = trail.create(at(10, 10), trail.defaults, env());
  instance.update?.(at(50, 10));
  instance.end?.(at(50, 10));
  let frames = 0;
  while (instance.step(FRAME) && frames < 100) frames++;
  expect(frames * FRAME).toBeLessThanOrEqual(trail.defaults.life);
});

test("charge: a longer hold throws a bigger release", () => {
  const release = (progress: number) => {
    const g = surface();
    const instance = charge.create(at(200, 200, { progress: 0 }), charge.defaults, env());
    instance.step(200);
    instance.end?.(at(200, 200, { progress }));
    for (let i = 0; i < 6; i++) instance.step(FRAME);
    instance.draw(g);
    return count(g.getImageData(0, 0, W, W).data);
  };
  expect(release(1)).toBeGreaterThan(release(0.2));
});

test("charge: the arc follows progress while held", () => {
  const held = (progress: number) => {
    const g = surface();
    const instance = charge.create(at(200, 200, { progress: 0 }), charge.defaults, env());
    instance.step(200);
    instance.update?.(at(200, 200, { progress }));
    instance.draw(g);
    return count(g.getImageData(0, 0, W, W).data);
  };
  expect(held(0.9)).toBeGreaterThan(held(0.2));
});

test("the harness catches an effect that paints outside its bounds", () => {
  const liar: Effect<object> = {
    name: "liar",
    kind: "burst",
    defaults: {},
    cost: 1,
    create(point) {
      let age = 0;
      return {
        step: (dt) => {
          age += dt;
          return age < 200;
        },
        draw: (g) => g.fillRect(point.x + 20, point.y, 4, 4),
        bounds: () => ({ x: point.x - 5, y: point.y - 5, width: 10, height: 10 }),
      };
    },
  };
  expect(run(liar).outside.length).toBeGreaterThan(0);
});

test("ripple with many rings never draws a negative radius", () => {
  const g = document.createElement("canvas").getContext("2d");
  if (!g) throw new Error("no 2d context");
  const env: Env = { random: createRandom(1), color: (c) => c, dpr: 1 };
  const point: TriggerPoint = { x: 100, y: 100, trigger: "down", pointerType: "mouse" };
  const instance = ripple.create(point, { ...ripple.defaults, rings: 12 }, env);
  // arc() throws IndexSizeError on a negative radius.
  for (let i = 0; i < 120 && instance.step(16); i++) instance.draw(g);
});
