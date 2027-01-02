import { afterEach, expect, test, vi } from "vitest";
import { defineEffect, fire, poofy } from "../src";
import { getRuntime, MAX_DT } from "../src/core/scheduler";
import { dot } from "./fixtures/dot";
import { recorder, types } from "./fixtures/recorder";
import { canvas, element, track, useTestRuntime } from "./helpers";

const ctx = useTestRuntime();
const live = () => getRuntime().entries.length;

afterEach(() => vi.restoreAllMocks());

function fakeMedia(active: string) {
  const real = window.matchMedia.bind(window);
  vi.spyOn(window, "matchMedia").mockImplementation((query) =>
    query.includes(active)
      ? ({ ...real(query), matches: true } as MediaQueryList)
      : real(query),
  );
}

test("plays at a point with no binding", () => {
  const { effect, log } = recorder("burst");
  track(fire(effect, { x: 40, y: 60 }));
  expect(live()).toBe(1);
  expect(log[0]?.point).toMatchObject({ x: 40, y: 60, trigger: "fire" });
  expect(getRuntime().bindings).toBe(0);
});

test("plays from the center of an element", () => {
  const el = element(
    '<div style="position:fixed;left:10px;top:20px;width:100px;height:40px"></div>',
  );
  const { effect, log } = recorder("burst");
  track(fire(effect, el));
  expect(log[0]?.point).toMatchObject({ x: 60, y: 40 });
});

// Records the options and the resolved color that each create gets.
function probe() {
  const seen: { size: number; color: string }[] = [];
  const effect = defineEffect({
    ...dot,
    create(point, options, env) {
      seen.push({ size: options.size, color: env.color("currentColor") });
      return dot.create(point, options, env);
    },
  });
  return { effect, seen };
}

test("merges options over the defaults", () => {
  const { effect, seen } = probe();
  track(fire(effect, { x: 0, y: 0 }, { options: { size: 4 } }));
  track(fire(effect, { x: 0, y: 0 }));
  expect(seen.map((s) => s.size)).toEqual([4, 10]);
});

test("resolves currentColor from the element", () => {
  const el = element('<button style="color: rgb(0, 128, 0)">ok</button>');
  const { effect, seen } = probe();
  track(fire(effect, el));
  expect(seen[0]?.color).toBe("rgb(0, 128, 0)");
});

test("a stream gets one point and ends", () => {
  const { effect, log } = recorder("stream");
  track(fire(effect, { x: 5, y: 5 }));
  expect(types(log)).toEqual(["create", "end"]);
});

test("ignores a follower", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const { effect, log } = recorder("follower");
  fire(effect, { x: 5, y: 5 });
  expect(log).toEqual([]);
  expect(warn).toHaveBeenCalledOnce();
});

test("ignores an element that is not in the document", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  fire(dot, document.createElement("div"));
  expect(live()).toBe(0);
  expect(warn).toHaveBeenCalledOnce();
});

test("ignores an element that is connected but not rendered", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const el = element('<div style="display:none;width:40px;height:40px"></div>');
  fire(dot, el);
  expect(live()).toBe(0);
  expect(warn).toHaveBeenCalledOnce();
});

test("an effect that throws neither throws to the caller nor leaves the canvas", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const broken = defineEffect({
    ...dot,
    create() {
      throw new Error("bad option");
    },
  });
  expect(() => fire(broken, { x: 0, y: 0 })).not.toThrow();
  expect(live()).toBe(0);
  expect(canvas()).toBe(null);
  expect(warn).toHaveBeenCalledOnce();
});

test("ignores a call made before the body exists", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const body = document.body;
  body.remove();
  try {
    expect(() => fire(dot, { x: 0, y: 0 })).not.toThrow();
  } finally {
    document.documentElement.appendChild(body);
  }
  expect(live()).toBe(0);
  expect(warn).toHaveBeenCalledOnce();
});

test("skips on reduced motion and forced colors unless turned off", () => {
  fakeMedia("prefers-reduced-motion");
  fire(dot, { x: 0, y: 0 });
  expect(live()).toBe(0);
  track(fire(dot, { x: 0, y: 0 }, { skip: { reducedMotion: false } }));
  expect(live()).toBe(1);
  vi.restoreAllMocks();
  fakeMedia("forced-colors");
  fire(dot, { x: 0, y: 0 });
  expect(live()).toBe(1);
});

test("finishes on its own and removes the canvas when no binding is left", () => {
  fire(dot, { x: 0, y: 0 }, { options: { life: 10 } });
  expect(canvas()?.isConnected).toBe(true);
  ctx.clock.advance(MAX_DT);
  expect(live()).toBe(0);
  expect(canvas()).toBe(null);
});

test("cancel removes only its own effects, at once", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el }));
  const keep = track(fire(dot, { x: 0, y: 0 }));
  const cancel = fire(dot, { x: 0, y: 0 });
  expect(live()).toBe(2);
  cancel();
  cancel();
  expect(live()).toBe(1);
  keep();
  expect(live()).toBe(0);
});
