import { expect, test, vi } from "vitest";
import { poofy } from "../src";
import { getRuntime, MAX_DT } from "../src/core/scheduler";
import { MAX_DPR } from "../src/core/stage";
import { dot } from "./fixtures/dot";
import { canvas, element, pointer, track, useTestRuntime } from "./helpers";

const ctx = useTestRuntime();

test("no canvas exists before the first emission", () => {
  track(poofy(dot, { on: "down" }));
  expect(canvas()).toBe(null);
  expect(document.querySelector("canvas")).toBe(null);
});

test("the canvas is a passive, hidden overlay sized to the viewport", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el }));
  pointer("pointerdown", el);
  const c = canvas();
  expect(c).not.toBe(null);
  if (!c) return;
  const dpr = Math.min(devicePixelRatio, MAX_DPR);
  expect(c.getAttribute("aria-hidden")).toBe("true");
  expect(getComputedStyle(c).pointerEvents).toBe("none");
  expect(getComputedStyle(c).position).toBe("fixed");
  expect(c.width).toBe(Math.round(innerWidth * dpr));
  expect(c.height).toBeGreaterThanOrEqual(Math.round(innerHeight * dpr));
});

test("the canvas releases its memory when idle and is removed after the last stop", () => {
  const el = element();
  const stop = track(poofy(dot, { on: "down", target: el, options: { life: 10 } }));
  pointer("pointerdown", el);
  ctx.clock.advance(MAX_DT);
  const c = canvas();
  expect(c?.width).toBe(0);
  expect(c?.isConnected).toBe(true);
  stop();
  expect(canvas()).toBe(null);
  expect(c?.isConnected).toBe(false);
});

test("stop() lets live bursts finish", () => {
  const el = element();
  const stop = track(poofy(dot, { on: "down", target: el, options: { life: 40 } }));
  pointer("pointerdown", el);
  stop();
  expect(getRuntime().entries.length).toBe(1);
  expect(canvas()?.isConnected).toBe(true);
  ctx.clock.advance(MAX_DT);
  expect(getRuntime().entries.length).toBe(0);
  expect(canvas()).toBe(null);
});

test("stop({ immediate: true }) removes only that binding's effects", () => {
  const a = element();
  const b = element();
  const stopA = track(poofy(dot, { on: "down", target: a }));
  track(poofy(dot, { on: "down", target: b }));
  pointer("pointerdown", a);
  pointer("pointerdown", b);
  stopA({ immediate: true });
  expect(getRuntime().entries.length).toBe(1);
});

test("a stopped binding no longer fires", () => {
  const el = element();
  const stop = track(poofy(dot, { on: "down", target: el }));
  stop({ immediate: true });
  pointer("pointerdown", el);
  expect(getRuntime().entries.length).toBe(0);
});

test("stop is safe to call twice", () => {
  const stop = poofy(dot, { on: "down" });
  stop();
  stop();
  expect(getRuntime().bindings).toBe(0);
});

test("the runtime is shared through a global key", () => {
  const key = Symbol.for("poofy.runtime");
  expect((globalThis as Record<symbol, unknown>)[key]).toBe(getRuntime());
});

test("the canvas joins the top layer above an open modal dialog", () => {
  const dialog = document.createElement("dialog");
  document.body.appendChild(dialog);
  const el = element();
  track(poofy(dot, { on: "down", target: el }));
  pointer("pointerdown", el);
  dialog.showModal();
  pointer("pointerdown", el);
  const c = canvas();
  if (c && typeof c.showPopover === "function") {
    expect(c.matches(":popover-open")).toBe(true);
  }
  dialog.close();
  dialog.remove();
});

test("a play after the loop went idle still raises the canvas above a modal", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el, options: { life: 50 } }));
  pointer("pointerdown", el);
  const c = canvas();
  if (!c || typeof c.showPopover !== "function") return;
  // Let the one play end, so the loop stops and the frame id is null again.
  for (let i = 0; i < 20 && getRuntime().frame !== null; i++) ctx.clock.advance(MAX_DT);
  expect(getRuntime().frame).toBeNull();
  const dialog = document.createElement("dialog");
  document.body.appendChild(dialog);
  dialog.showModal();
  // The canvas is always an open popover, so only a fresh showPopover puts
  // it above a modal that opened after it.
  const show = vi.spyOn(c, "showPopover");
  pointer("pointerdown", el);
  expect(show).toHaveBeenCalled();
  dialog.close();
  dialog.remove();
});

test("an option set to undefined keeps the effect's default", () => {
  const el = element();
  // The types reject undefined under exactOptionalPropertyTypes, but plain
  // JavaScript and looser configs can still pass it.
  const options = { life: undefined } as unknown as { life: number };
  track(poofy(dot, { on: "down", target: el, options }));
  pointer("pointerdown", el);
  expect(getRuntime().entries.length).toBe(1);
  expect(Number.isFinite(getRuntime().total)).toBe(true);
  ctx.clock.advance(MAX_DT);
  expect(getRuntime().entries.length).toBe(1);
});
