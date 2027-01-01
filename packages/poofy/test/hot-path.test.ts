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

test("many plays query the top layer once per frame", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el, options: { life: 100 } }));
  const query = vi.spyOn(document, "querySelectorAll");
  // One check is one query per selector, `:modal` and `:popover-open`. The
  // first event checks twice: the first play runs while the loop is idle,
  // and the next plays see the new frame id once.
  for (let i = 0; i < 50; i++) pointer("pointerdown", el);
  expect(getRuntime().entries.length).toBe(50);
  expect(query.mock.calls.length).toBeLessThanOrEqual(4);
  query.mockClear();
  ctx.clock.advance(16);
  for (let i = 0; i < 50; i++) pointer("pointerdown", el);
  expect(query.mock.calls.length).toBeLessThanOrEqual(2);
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

test("when an older copy's loop runs, a play checks the top layer at once", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el, options: { life: 100 } }));
  const rt = getRuntime();
  // A frame this copy did not request, as an older copy's loop would hold.
  const foreign = ctx.clock.request(() => {});
  rt.frame = foreign;
  const query = vi.spyOn(document, "querySelectorAll");
  pointer("pointerdown", el);
  expect(query).toHaveBeenCalled();
  ctx.clock.cancel(foreign);
  rt.frame = null;
});
