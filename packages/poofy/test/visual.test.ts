import { expect, test } from "vitest";
import { poofy } from "../src";
import { getRuntime } from "../src/core/scheduler";
import { dot } from "./fixtures/dot";
import { canvas, element, pointer, track, useTestRuntime } from "./helpers";

const ctx = useTestRuntime();

function pixel(x: number, y: number): number[] {
  const c = canvas();
  const g = c?.getContext("2d");
  if (!c || !g) throw new Error("no canvas");
  const dpr = getRuntime().stage.dpr;
  return Array.from(g.getImageData(Math.round(x * dpr), Math.round(y * dpr), 1, 1).data);
}

test("draws at the pointer in CSS pixels and clears the old area", () => {
  const el = element();
  track(poofy(dot, { on: "down", target: el, options: { life: 1000 } }));
  pointer("pointerdown", el, { clientX: 40, clientY: 60 });
  ctx.clock.advance(16);
  expect(pixel(40, 60)).toEqual([255, 0, 0, 255]);
  expect(pixel(80, 60)).toEqual([0, 0, 0, 0]);
});

test("resolves CSS variables from the bound element", () => {
  const el = element('<div style="--hit: rgb(0, 0, 255)">x</div>');
  track(
    poofy(dot, {
      on: "down",
      target: el,
      options: { color: "var(--hit)", life: 1000 },
    }),
  );
  pointer("pointerdown", el, { clientX: 30, clientY: 30 });
  ctx.clock.advance(16);
  expect(pixel(30, 30)).toEqual([0, 0, 255, 255]);
});

test("a later frame clears the area an earlier instance painted", () => {
  const short = element();
  const long = element();
  track(poofy(dot, { on: "down", target: short, options: { life: 20 } }));
  track(poofy(dot, { on: "down", target: long, options: { life: 1000 } }));
  pointer("pointerdown", short, { clientX: 20, clientY: 20 });
  pointer("pointerdown", long, { clientX: 200, clientY: 200 });
  ctx.clock.advance(16);
  expect(pixel(20, 20)).toEqual([255, 0, 0, 255]);
  ctx.clock.advance(16);
  expect(pixel(20, 20)).toEqual([0, 0, 0, 0]);
  expect(pixel(200, 200)).toEqual([255, 0, 0, 255]);
});
