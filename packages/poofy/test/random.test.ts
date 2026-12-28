import { expect, test } from "vitest";
import { createRandom } from "../src/core/random";

test("the same seed gives the same sequence", () => {
  const a = createRandom(42);
  const b = createRandom(42);
  const run = (r: () => number) => Array.from({ length: 5 }, r);
  expect(run(a)).toEqual(run(b));
});

test("values sit in [0, 1)", () => {
  const r = createRandom(7);
  for (let i = 0; i < 1000; i++) {
    const v = r();
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThan(1);
  }
});
