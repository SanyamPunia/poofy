import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { poofy } from "../src";
import { HOLD_DELAY } from "../src/core/triggers/hold";
import type { Effect } from "../src/core/types";
import { recorder, types } from "./fixtures/recorder";
import { click, element, pointer, track, useTestRuntime } from "./helpers";

const ctx = useTestRuntime();

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "performance"],
  });
});
afterEach(() => vi.useRealTimers());

function coloredElements() {
  const red = element('<div style="color: rgb(255, 0, 0); --fx: rgb(0, 128, 0)"></div>');
  const blue = element(
    '<div style="color: rgb(0, 0, 255); --fx: rgb(255, 255, 0)"></div>',
  );
  return { red, blue };
}

function coloredEffect(kind: "burst" | "stream") {
  const base = recorder(kind);
  const colors: string[][] = [];
  const effect: Effect<object> = {
    ...base.effect,
    create(point, options, env) {
      colors.push([env.color("currentColor"), env.color("var(--fx)")]);
      return base.effect.create(point, options, env);
    },
  };
  return { effect, colors, log: base.log };
}

const RED = ["rgb(255, 0, 0)", "rgb(0, 128, 0)"];
const BLUE = ["rgb(0, 0, 255)", "rgb(255, 255, 0)"];

test("page clicks resolve colors at each originating element", () => {
  const { red, blue } = coloredElements();
  const { effect, colors } = coloredEffect("burst");
  track(poofy(effect, { on: "click" }));
  click(red);
  ctx.clock.advance(16);
  red.remove();
  click(blue);
  expect(colors).toEqual([RED, BLUE]);
});

test("overlapping delayed holds keep their own colors under one binding", () => {
  const { red, blue } = coloredElements();
  const { effect, colors } = coloredEffect("stream");
  track(poofy(effect, { on: "hold" }));
  pointer("pointerdown", red, { pointerId: 1 });
  pointer("pointerdown", blue, { pointerId: 2 });
  vi.advanceTimersByTime(HOLD_DELAY);
  expect(colors).toEqual([RED, BLUE]);
  pointer("pointerup", window, { pointerId: 1 });
  pointer("pointerup", window, { pointerId: 2 });
});

test("drag bursts keep their origin after another pointer starts a drag", () => {
  const { red, blue } = coloredElements();
  const { effect, colors } = coloredEffect("burst");
  track(poofy(effect, { on: "drag" }));
  pointer("pointerdown", red, { pointerId: 1, clientX: 0 });
  pointer("pointermove", red, { pointerId: 1, clientX: 6 });
  pointer("pointerdown", blue, { pointerId: 2, clientX: 100 });
  pointer("pointermove", blue, { pointerId: 2, clientX: 106 });
  pointer("pointermove", window, { pointerId: 1, clientX: 12 });
  expect(colors).toEqual([RED, RED, BLUE, BLUE, RED]);
  pointer("pointerup", window, { pointerId: 1 });
  pointer("pointerup", window, { pointerId: 2 });
  pointer("pointermove", window, { pointerId: 1, clientX: 30 });
  expect(colors).toHaveLength(5);
});

test.each(["release", "cancel", "stop"])("a pending hold is discarded on %s", (end) => {
  const { red } = coloredElements();
  const { effect, log } = coloredEffect("stream");
  const stop = track(poofy(effect, { on: "hold" }));
  pointer("pointerdown", red, { pointerId: 1 });
  red.remove();
  if (end === "stop") stop();
  else
    pointer(end === "release" ? "pointerup" : "pointercancel", window, { pointerId: 1 });
  vi.advanceTimersByTime(HOLD_DELAY + 100);
  expect(log).toEqual([]);
  expect(vi.getTimerCount()).toBe(0);
  stop();
});

test("keeping and recalling stop does not leave an active hold or timer", () => {
  const { red } = coloredElements();
  const { effect, log } = coloredEffect("stream");
  const stop = track(poofy(effect, { on: "hold" }));
  pointer("pointerdown", red, { pointerId: 1 });
  vi.advanceTimersByTime(HOLD_DELAY);
  red.remove();
  stop();
  stop();
  vi.advanceTimersByTime(1000);
  expect(types(log)).toEqual(["create", "end"]);
  expect(vi.getTimerCount()).toBe(0);
  ctx.clock.advance(16);
  expect(ctx.clock.pending()).toBe(false);
});
