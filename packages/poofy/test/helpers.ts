import { afterEach, beforeEach, expect } from "vitest";
import { type Clock, setClock } from "../src/core/clock";
import { createRandom, setRandom } from "../src/core/random";
import { getRuntime } from "../src/core/scheduler";
import type { Stop } from "../src/core/types";

export interface ManualClock extends Clock {
  /** Runs the pending frame `ms` later. */
  advance(ms: number): void;
  pending(): boolean;
}

export function manualClock(): ManualClock {
  let time = 0;
  let id = 0;
  let callback: ((t: number) => void) | null = null;
  return {
    now: () => time,
    request(cb) {
      callback = cb;
      return ++id;
    },
    cancel() {
      callback = null;
    },
    advance(ms) {
      time += ms;
      const cb = callback;
      callback = null;
      cb?.(time);
    },
    pending: () => callback !== null,
  };
}

const stops: Stop[] = [];

/** Registers a binding so the test cleans it up. */
export function track(stop: Stop): Stop {
  stops.push(stop);
  return stop;
}

export function useTestRuntime(): { clock: ManualClock } {
  const ctx = { clock: manualClock() };
  beforeEach(() => {
    ctx.clock = manualClock();
    setClock(ctx.clock);
    setRandom(createRandom(1));
  });
  afterEach(() => {
    for (const stop of stops.splice(0)) stop({ immediate: true });
    // A test that leaves state behind breaks the next one in ways that are hard to trace.
    const rt = getRuntime();
    expect(rt.bindings, "bindings left after test").toBe(0);
    expect(rt.total, "cost left after test").toBe(0);
    expect(rt.stage.canvas, "canvas left after test").toBe(null);
    getSelection()?.removeAllRanges();
    setClock();
    setRandom();
  });
  return ctx;
}

export function canvas(): HTMLCanvasElement | null {
  return getRuntime().stage.canvas;
}

export function pointer(
  type: string,
  target: EventTarget,
  init: PointerEventInit = {},
): PointerEvent {
  const event = new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: 50,
    clientY: 50,
    button: 0,
    pointerType: "mouse",
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

export function click(target: EventTarget, init: MouseEventInit = {}): MouseEvent {
  const event = new MouseEvent("click", {
    bubbles: true,
    cancelable: true,
    clientX: 50,
    clientY: 50,
    button: 0,
    detail: 1,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

export function element(html = "<button>hit</button>"): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = html;
  document.body.appendChild(host);
  return host.firstElementChild as HTMLElement;
}
