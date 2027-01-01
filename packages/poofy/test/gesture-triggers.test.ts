import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { poofy } from "../src";
import { createSpacer, IDLE } from "../src/core/triggers/gesture";
import { HOLD_DELAY, HOLD_FULL } from "../src/core/triggers/hold";
import { recorder, types } from "./fixtures/recorder";
import { element, pointer, track, useTestRuntime } from "./helpers";

const ctx = useTestRuntime();

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "performance"],
  });
});
afterEach(() => {
  vi.useRealTimers();
});

const xs = (log: ReturnType<typeof recorder>["log"]) =>
  log.map((c) => Math.round(c.point.x));

describe("spacer", () => {
  test("emits points at a fixed spacing along each segment, with carry", () => {
    const out: number[] = [];
    const spacer = createSpacer(10);
    const push = (x: number) => spacer(x, 0, (px) => out.push(Math.round(px)));
    push(0);
    push(4);
    push(25);
    push(25);
    push(41);
    expect(out).toEqual([0, 10, 20, 30, 40]);
  });
});

describe("move", () => {
  test("creates on the first move, updates along the path, ends when idle", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "move", target: el }));
    pointer("pointermove", el, { clientX: 0, clientY: 0 });
    pointer("pointermove", el, { clientX: 30, clientY: 0 });
    expect(types(log)).toEqual([
      "create",
      "update",
      "update",
      "update",
      "update",
      "update",
    ]);
    expect(xs(log)).toEqual([0, 6, 12, 18, 24, 30]);
    vi.advanceTimersByTime(IDLE - 1);
    expect(log.at(-1)?.type).toBe("update");
    vi.advanceTimersByTime(1);
    expect(log.at(-1)?.type).toBe("end");
  });

  test("ends when the pointer leaves the target", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "move", target: el }));
    pointer("pointermove", el);
    pointer("pointerleave", el, { bubbles: false });
    expect(types(log)).toEqual(["create", "end"]);
  });

  test("ends on pointercancel, as when the browser starts a pan", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "move", target: el }));
    pointer("pointermove", el, { pointerId: 7, pointerType: "touch" });
    pointer("pointercancel", el, { pointerId: 7 });
    expect(types(log)).toEqual(["create", "end"]);
  });

  test("carries velocity", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "move", target: el }));
    pointer("pointermove", el, { clientX: 0 });
    pointer("pointermove", el, { clientX: 12 });
    expect(log.at(-1)?.point.velocity).toBeDefined();
  });

  test("a burst effect on move plays at every point", () => {
    const el = element();
    const { effect, log } = recorder("burst");
    track(poofy(effect, { on: "move", target: el }));
    pointer("pointermove", el, { clientX: 0 });
    pointer("pointermove", el, { clientX: 18 });
    expect(types(log)).toEqual(["create", "create", "create", "create"]);
  });
});

describe("drag", () => {
  test("starts at the press after the threshold and ends on release", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "drag", target: el }));
    pointer("pointerdown", el, { clientX: 0, clientY: 0 });
    pointer("pointermove", el, { clientX: 2, clientY: 0 });
    expect(log).toEqual([]);
    pointer("pointermove", el, { clientX: 12, clientY: 0 });
    expect(xs(log)).toEqual([0, 6, 12]);
    expect(log[0]?.type).toBe("create");
    pointer("pointerup", document.body);
    expect(log.at(-1)?.type).toBe("end");
  });

  test("a click without movement does not start a drag", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "drag", target: el }));
    pointer("pointerdown", el);
    pointer("pointerup", el);
    pointer("pointermove", el, { clientX: 200 });
    expect(log).toEqual([]);
  });

  test("follows the pointer outside the target until release", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "drag", target: el }));
    pointer("pointerdown", el, { clientX: 0 });
    pointer("pointermove", document.body, { clientX: 30 });
    expect(log.length).toBeGreaterThan(1);
  });

  test("skips are checked on the press, so the drag's own selection does not cancel it", () => {
    const el = element("<p>some text to select</p>");
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "drag", target: el }));
    pointer("pointerdown", el, { clientX: 0 });
    const range = document.createRange();
    range.selectNodeContents(el);
    getSelection()?.addRange(range);
    pointer("pointermove", el, { clientX: 20 });
    expect(log[0]?.type).toBe("create");
  });

  test("separate pointers make separate gestures", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "drag", target: el }));
    pointer("pointerdown", el, { pointerId: 1, clientX: 0 });
    pointer("pointerdown", el, { pointerId: 2, clientX: 100 });
    pointer("pointermove", el, { pointerId: 1, clientX: 10 });
    pointer("pointermove", el, { pointerId: 2, clientX: 110 });
    expect(log.filter((c) => c.type === "create").length).toBe(2);
  });
});

describe("hold", () => {
  test("starts after the delay, reports progress and ends on release", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "hold", target: el }));
    pointer("pointerdown", el);
    vi.advanceTimersByTime(HOLD_DELAY - 1);
    expect(log).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(log[0]?.type).toBe("create");
    expect(log[0]?.point.progress).toBe(0);
    vi.advanceTimersByTime(HOLD_FULL / 2);
    expect(log.at(-1)?.point.progress).toBeCloseTo(0.5, 1);
    vi.advanceTimersByTime(HOLD_FULL);
    expect(log.at(-1)?.point.progress).toBe(1);
    pointer("pointerup", el);
    expect(log.at(-1)?.type).toBe("end");
  });

  test("a short press does not start a hold", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "hold", target: el }));
    pointer("pointerdown", el);
    vi.advanceTimersByTime(50);
    pointer("pointerup", el);
    vi.advanceTimersByTime(500);
    expect(log).toEqual([]);
  });

  test("moving past the slop ends the hold", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "hold", target: el }));
    pointer("pointerdown", el, { clientX: 0 });
    vi.advanceTimersByTime(HOLD_DELAY + 100);
    pointer("pointermove", el, { clientX: 20 });
    expect(log.at(-1)?.type).toBe("end");
  });
});

describe("wheel", () => {
  const wheel = (target: EventTarget, init: WheelEventInit) =>
    target.dispatchEvent(
      new WheelEvent("wheel", { bubbles: true, clientX: 5, clientY: 5, ...init }),
    );

  test("creates, updates and ends after a pause, with direction and delta in px", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "wheel", target: el }));
    wheel(el, { deltaY: 30 });
    wheel(el, { deltaY: 2, deltaMode: 1 });
    expect(types(log)).toEqual(["create", "update"]);
    expect(log[0]?.point.direction).toEqual({ x: 0, y: 1 });
    expect(log[1]?.point.delta).toBe(32);
    vi.advanceTimersByTime(IDLE);
    expect(log.at(-1)?.type).toBe("end");
  });

  test("ctrl+wheel (pinch zoom) is skipped by default", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "wheel", target: el }));
    wheel(el, { deltaY: 10, ctrlKey: true });
    expect(log).toEqual([]);
  });
});

test("stop() ends live streams", () => {
  const el = element();
  const { effect, log } = recorder("stream");
  const stop = track(poofy(effect, { on: "drag", target: el }));
  pointer("pointerdown", el, { clientX: 0 });
  pointer("pointermove", el, { clientX: 20 });
  stop();
  expect(log.at(-1)?.type).toBe("end");
  pointer("pointermove", el, { clientX: 40 });
  expect(log.at(-1)?.type).toBe("end");
  // The ended stream finishes on its next frame.
  ctx.clock.advance(16);
});

describe("follow", () => {
  test("stays live through a pause and ends when the pointer leaves", () => {
    const el = element();
    const { effect, log } = recorder("follower");
    track(poofy(effect, { on: "follow", target: el }));
    pointer("pointermove", el, { clientX: 0, clientY: 0 });
    pointer("pointermove", el, { clientX: 12, clientY: 0 });
    vi.advanceTimersByTime(IDLE * 20);
    expect(log.at(-1)?.type).toBe("update");
    pointer("pointermove", el, { clientX: 24, clientY: 0 });
    expect(types(log).filter((t) => t === "create")).toHaveLength(1);
    pointer("pointerleave", el, { bubbles: false });
    expect(log.at(-1)?.type).toBe("end");
  });

  test("ends when its target is removed and the pointer moves on", () => {
    const el = element();
    const child = document.createElement("span");
    el.appendChild(child);
    const { effect, log } = recorder("follower");
    track(poofy(effect, { on: "follow", target: el }));
    pointer("pointermove", el, { clientX: 0 });
    // A move over the target's own child keeps it.
    pointer("pointermove", child, { clientX: 6 });
    expect(log.at(-1)?.type).toBe("update");
    // A removed node sends no pointerleave, and follow has no idle timer.
    el.remove();
    pointer("pointermove", document.body, { clientX: 12 });
    expect(log.at(-1)?.type).toBe("end");
  });

  test("a touch never starts it", () => {
    const el = element();
    const { effect, log } = recorder("follower");
    track(poofy(effect, { on: "follow", target: el }));
    pointer("pointermove", el, { pointerType: "touch", pointerId: 3 });
    expect(log).toEqual([]);
  });

  test("a stream runs on it too", () => {
    const el = element();
    const { effect, log } = recorder("stream");
    track(poofy(effect, { on: "follow", target: el }));
    pointer("pointermove", el, { clientX: 0 });
    vi.advanceTimersByTime(IDLE * 2);
    pointer("pointermove", el, { clientX: 12 });
    expect(types(log)).toEqual(["create", "update", "update"]);
  });

  test("a follower on another trigger and a burst on follow are ignored", () => {
    const el = element();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const follower = recorder("follower");
    const burst = recorder("burst");
    track(poofy(follower.effect, { on: ["click", "move"], target: el }));
    track(poofy(burst.effect, { on: "follow", target: el }));
    pointer("pointermove", el, { clientX: 0 });
    pointer("pointermove", el, { clientX: 30 });
    el.click();
    expect(follower.log).toEqual([]);
    expect(burst.log).toEqual([]);
    expect(warn).toHaveBeenCalledTimes(3);
    warn.mockRestore();
  });
});
