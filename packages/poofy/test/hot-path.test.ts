import { afterEach, expect, test, vi } from "vitest";
import { poofy } from "../src";
import { getRuntime } from "../src/core/scheduler";
import { dot } from "./fixtures/dot";
import { element, pointer, track, useTestRuntime } from "./helpers";

// The hot-path rules in CLAUDE.md, checked by count, because frame timing is
// noise in a test. A play must not query the document, and a frame reads the
// scroll position at most once, whatever the number of live effects.

const ctx = useTestRuntime();

afterEach(() => {
  vi.restoreAllMocks();
});

test("many plays in one event query the top layer once, on the next frame", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el, options: { life: 100 } }));
  const query = vi.spyOn(document, "querySelectorAll");
  for (let i = 0; i < 50; i++) pointer("pointerdown", el);
  expect(getRuntime().entries.length).toBe(50);
  expect(query).not.toHaveBeenCalled();
  ctx.clock.advance(16);
  expect(query.mock.calls.length).toBeLessThanOrEqual(1);
  ctx.clock.advance(16);
  expect(query.mock.calls.length).toBeLessThanOrEqual(1);
});

test("a frame reads the scroll position once for every live burst", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el, options: { life: 100 } }));
  for (let i = 0; i < 50; i++) pointer("pointerdown", el);
  const x = vi.spyOn(window, "scrollX", "get");
  const y = vi.spyOn(window, "scrollY", "get");
  ctx.clock.advance(16);
  expect(x).toHaveBeenCalledTimes(1);
  expect(y).toHaveBeenCalledTimes(1);
});
