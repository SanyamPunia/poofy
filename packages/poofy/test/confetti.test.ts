import { describe, expect, test } from "vitest";
import { poofy } from "../src";
import { createRandom, setRandom } from "../src/core/random";
import { getRuntime } from "../src/core/scheduler";
import { confetti } from "../src/effects/confetti";
import { pose } from "../src/effects/confetti-motion";
import { referenceKeyframes, referenceTiming } from "./fixtures/reference-confetti";
import { canvas, element, pointer, track, useTestRuntime } from "./helpers";

const ctx = useTestRuntime();

describe("motion matches the portfolio's WAAPI burst", () => {
  const cases = [
    [30, 0],
    [-20, 25],
    [0, -36],
    [12.5, 18.25],
  ] as const;
  const times = [0, 40, 120, 200, 231, 300, 380, 419];

  for (const [i, [dx, dy]] of cases.entries()) {
    test(`pixel ${i} (${dx}, ${dy})`, () => {
      const span = document.createElement("span");
      span.style.cssText = "position:absolute;left:0;top:0;width:3px;height:3px";
      document.body.appendChild(span);
      const timing = referenceTiming(i);
      const animation = span.animate(referenceKeyframes(dx, dy), timing);
      animation.pause();
      for (const t of times) {
        animation.currentTime = t;
        const m = new DOMMatrix(getComputedStyle(span).transform);
        const expected = {
          x: m.e,
          y: m.f,
          scale: m.a,
          opacity: Number(getComputedStyle(span).opacity),
        };
        const got = pose(dx, dy, 8, timing.duration as number, t, {
          x: 0,
          y: 0,
          scale: 0,
          opacity: 0,
        });
        expect(got, `t=${t}`).not.toBe(null);
        if (!got) continue;
        expect(got.x, `x at t=${t}`).toBeCloseTo(expected.x, 1);
        expect(got.y, `y at t=${t}`).toBeCloseTo(expected.y, 1);
        expect(got.scale, `scale at t=${t}`).toBeCloseTo(expected.scale, 2);
        expect(got.opacity, `opacity at t=${t}`).toBeCloseTo(expected.opacity, 2);
      }
      animation.cancel();
      span.remove();
    });
  }

  test("a pixel is gone once its duration ends", () => {
    expect(pose(10, 10, 8, 420, 420, { x: 0, y: 0, scale: 0, opacity: 0 })).toBe(null);
  });
});

function readArea(x: number, y: number, r: number): ImageData {
  const c = canvas();
  const g = c?.getContext("2d");
  if (!c || !g) throw new Error("no canvas");
  const dpr = getRuntime().stage.dpr;
  return g.getImageData((x - r) * dpr, (y - r) * dpr, 2 * r * dpr, 2 * r * dpr);
}

function burstAt(
  x: number,
  y: number,
  frames: number,
): { image: ImageData; stop: () => void } {
  const el = element();
  const stop = track(poofy(confetti, { on: "down", target: el }));
  pointer("pointerdown", el, { clientX: x, clientY: y });
  for (let i = 0; i < frames; i++) ctx.clock.advance(16);
  return { image: readArea(x, y, 50), stop: () => stop({ immediate: true }) };
}

describe("drawing", () => {
  test("the same seed draws the same pixels", () => {
    const a = burstAt(100, 100, 6);
    const first = Array.from(a.image.data);
    a.stop();
    setRandom(createRandom(1));
    const second = Array.from(burstAt(300, 100, 6).image.data);
    expect(second).toEqual(first);
  });

  test("draws eight pixels in the palette, inside the reach", () => {
    const { image } = burstAt(120, 120, 4);
    const dpr = getRuntime().stage.dpr;
    const palette = confetti.defaults.colors.map((hex) => [
      Number.parseInt(hex.slice(1, 3), 16),
      Number.parseInt(hex.slice(3, 5), 16),
      Number.parseInt(hex.slice(5, 7), 16),
    ]);
    let painted = 0;
    for (let i = 0; i < image.data.length; i += 4) {
      const alpha = image.data[i + 3] ?? 0;
      if (alpha < 200) continue;
      painted++;
      const rgb = [image.data[i], image.data[i + 1], image.data[i + 2]] as number[];
      const near = palette.some((p) =>
        p.every((v, k) => Math.abs(v - (rgb[k] ?? 0)) <= 6),
      );
      expect(near, `rgb ${rgb}`).toBe(true);
      const px = ((i / 4) % image.width) / dpr - 50;
      const py = Math.floor(i / 4 / image.width) / dpr - 50;
      expect(Math.hypot(px, py)).toBeLessThan(36 + 8 + 4);
    }
    // Eight pixels of 2 or 3 CSS px, a little smaller from antialiasing.
    expect(painted).toBeGreaterThan(8 * dpr * dpr);
  });

  test("the burst ends after the last pixel and the canvas goes idle", () => {
    const el = element();
    track(poofy(confetti, { on: "down", target: el }));
    pointer("pointerdown", el);
    const life = 420 + 7 * 12;
    for (let t = 0; t < life - 50; t += 50) ctx.clock.advance(50);
    expect(getRuntime().entries.length).toBe(1);
    ctx.clock.advance(50);
    ctx.clock.advance(50);
    expect(getRuntime().entries.length).toBe(0);
    expect(canvas()?.width).toBe(0);
  });

  test("CSS variables work as colors", () => {
    const el = element('<div style="--c: rgb(0, 128, 0)">x</div>');
    track(
      poofy(confetti, {
        on: "down",
        target: el,
        options: { colors: ["var(--c)"], sizes: [6] },
      }),
    );
    pointer("pointerdown", el, { clientX: 150, clientY: 150 });
    ctx.clock.advance(16);
    const image = readArea(150, 150, 50);
    let green = 0;
    for (let i = 0; i < image.data.length; i += 4) {
      if (
        (image.data[i + 3] ?? 0) > 200 &&
        image.data[i + 1] === 128 &&
        image.data[i] === 0
      )
        green++;
    }
    expect(green).toBeGreaterThan(0);
  });
});

describe("cost and limit", () => {
  test("cost is the pixel count", () => {
    const el = element();
    track(poofy(confetti, { on: "down", target: el, options: { count: 12 } }));
    pointer("pointerdown", el);
    expect(getRuntime().total).toBe(12);
  });

  test("limit caps a binding's live pixels, like the portfolio's cap of 48", () => {
    const el = element();
    track(poofy(confetti, { on: "down", target: el, limit: 48 }));
    for (let i = 0; i < 10; i++) pointer("pointerdown", el);
    expect(getRuntime().total).toBe(48);
    expect(getRuntime().entries.length).toBe(6);
  });
});
