import { expect, test } from "vitest";
import { poofy } from "../src";
import { getRuntime, MAX_DT } from "../src/core/scheduler";
import { dot } from "./fixtures/dot";
import { element, pointer, track, useTestRuntime } from "./helpers";

const ctx = useTestRuntime();

test("steps instances on each frame and drops finished ones", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el, options: { life: 30 } }));
  pointer("pointerdown", el);
  expect(getRuntime().entries.length).toBe(1);
  ctx.clock.advance(16);
  expect(getRuntime().entries.length).toBe(1);
  ctx.clock.advance(16);
  expect(getRuntime().entries.length).toBe(0);
});

test("clamps dt so a long pause does not skip the effect", () => {
  const el = element();
  const steps: number[] = [];
  const spy = {
    ...dot,
    create: (
      p: Parameters<typeof dot.create>[0],
      o: Parameters<typeof dot.create>[1],
      env: Parameters<typeof dot.create>[2],
    ) => {
      const inner = dot.create(p, o, env);
      return {
        ...inner,
        step: (dt: number) => {
          steps.push(dt);
          return inner.step(dt);
        },
      };
    },
  };
  track(poofy(spy, { on: "down", target: el }));
  pointer("pointerdown", el);
  ctx.clock.advance(5000);
  expect(steps).toEqual([MAX_DT]);
});

test("the loop stops when nothing is live", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el, options: { life: 10 } }));
  pointer("pointerdown", el);
  expect(ctx.clock.pending()).toBe(true);
  ctx.clock.advance(16);
  expect(ctx.clock.pending()).toBe(false);
  expect(getRuntime().frame).toBe(null);
});

test("over budget, the oldest instance of the same binding goes first", () => {
  const rt = getRuntime();
  const before = rt.budget;
  rt.budget = 3;
  try {
    const a = element();
    const b = element();
    track(poofy(dot, { on: "down", target: a }));
    track(poofy(dot, { on: "down", target: b }));
    pointer("pointerdown", a, { clientX: 1 });
    pointer("pointerdown", b, { clientX: 2 });
    pointer("pointerdown", a, { clientX: 3 });
    pointer("pointerdown", a, { clientX: 4 });
    const xs = rt.entries.map((e) => e.instance.bounds().x + 5);
    expect(xs).toEqual([2, 3, 4]);
    expect(rt.total).toBe(3);
  } finally {
    rt.budget = before;
  }
});

test("over budget, another binding's effects never drop a follower", () => {
  const rt = getRuntime();
  const before = rt.budget;
  rt.budget = 3;
  try {
    const a = element();
    const follower = { ...dot, name: "held", kind: "follower" as const };
    track(poofy(follower, { on: "follow", target: a, options: { life: 1e6 } }));
    pointer("pointermove", a, { clientX: 1 });
    // A new binding for each burst, so none has an entry of its own to drop
    // first and the oldest entry, the follower, is next in line.
    for (let i = 0; i < 6; i++) {
      const b = element();
      track(poofy(dot, { on: "down", target: b }));
      pointer("pointerdown", b, { clientX: 10 + i });
    }
    expect(rt.entries.filter((e) => e.held)).toHaveLength(1);
    expect(rt.total).toBe(3);
  } finally {
    rt.budget = before;
  }
});

test("a cost function sets the entry cost from options", () => {
  const el = element();
  const costly = { ...dot, cost: (o: { size: number }) => o.size };
  track(poofy(costly, { on: "down", target: el, options: { size: 7 } }));
  pointer("pointerdown", el);
  expect(getRuntime().total).toBe(7);
});

const throwing = (where: "step" | "draw") => ({
  ...dot,
  name: `throws-in-${where}`,
  create: (
    p: Parameters<typeof dot.create>[0],
    o: Parameters<typeof dot.create>[1],
    env: Parameters<typeof dot.create>[2],
  ) => {
    const inner = dot.create(p, o, env);
    return {
      ...inner,
      step: (dt: number) => {
        if (where === "step") throw new Error("boom");
        return inner.step(dt);
      },
      draw: (g: CanvasRenderingContext2D) => {
        if (where === "draw") throw new Error("boom");
        inner.draw(g);
      },
    };
  },
});

for (const where of ["step", "draw"] as const) {
  test(`an effect that throws in ${where} is dropped and the others keep playing`, () => {
    const el = element();
    track(poofy(dot, { on: "down", target: el, options: { life: 100 } }));
    track(poofy(throwing(where), { on: "down", target: el, options: { life: 100 } }));
    pointer("pointerdown", el);
    expect(getRuntime().entries.length).toBe(2);
    ctx.clock.advance(16);
    expect(getRuntime().entries.length).toBe(1);
    expect(getRuntime().total).toBe(dot.cost);
    // The loop is still running: the good effect finishes on its own.
    for (let i = 0; i < 10; i++) ctx.clock.advance(16);
    expect(getRuntime().entries.length).toBe(0);
    expect(getRuntime().total).toBe(0);
  });
}
