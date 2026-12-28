import { expect, type Page, test } from "@playwright/test";
import { bind, open } from "./util";

// PLAN.md goal 3: 60 fps with `trail` plus 10 clicks a second, at 4x CPU
// throttle and DPR 2. Headless frame timing is noisy, so the same input runs
// once with nothing bound as a baseline, and the effects may add little to it.

test.use({ deviceScaleFactor: 2, viewport: { width: 1280, height: 800 } });

interface Run {
  frames: number;
  long: number;
  p95: number;
  script: number;
}

async function drive(page: Page): Promise<Run> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const before = await cdp.send("Performance.getMetrics");
  await page.evaluate(() => {
    const w = window as unknown as { gaps: number[]; going: boolean };
    w.gaps = [];
    w.going = true;
    let last = performance.now();
    const loop = (t: number) => {
      w.gaps.push(t - last);
      last = t;
      if (w.going) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  // 3 seconds: the pointer circles the page and clicks every 100 ms.
  const start = Date.now();
  let i = 0;
  while (Date.now() - start < 3000) {
    const a = i / 6;
    const x = 640 + Math.cos(a) * 300;
    const y = 400 + Math.sin(a) * 250;
    await page.mouse.move(x, y);
    if (i % 6 === 0) {
      await page.mouse.down();
      await page.mouse.up();
    }
    i++;
    await page.waitForTimeout(16);
  }
  const gaps = await page.evaluate(() => {
    const w = window as unknown as { gaps: number[]; going: boolean };
    w.going = false;
    return w.gaps.slice(5);
  });
  const after = await cdp.send("Performance.getMetrics");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const metric = (m: typeof before, name: string) =>
    m.metrics.find((x) => x.name === name)?.value ?? 0;
  const sorted = [...gaps].sort((a, b) => a - b);
  return {
    frames: gaps.length,
    long: gaps.filter((g) => g > 25).length,
    p95: sorted[Math.floor(sorted.length * 0.95)] ?? 0,
    script: (metric(after, "ScriptDuration") - metric(before, "ScriptDuration")) * 1000,
  };
}

test("trail plus 10 clicks a second at 4x throttle and DPR 2 holds the frame rate", async ({
  page,
}) => {
  await open(page);
  const base = await drive(page);

  await page.reload();
  await open(page);
  await bind(page, "trail", { on: "move" });
  await bind(page, "confetti", { on: "down" });
  await bind(page, "ripple", { on: "down" });
  const fx = await drive(page);

  console.log("baseline", JSON.stringify(base));
  console.log("poofy ", JSON.stringify(fx));
  // Within 10% of the baseline frame count, and no more than a few extra long frames.
  expect(fx.frames).toBeGreaterThanOrEqual(base.frames * 0.9);
  expect(fx.long - base.long).toBeLessThanOrEqual(3);
  expect(fx.p95).toBeLessThan(20);
  // Script time added by poofy, throttled: under 4 ms per frame on average.
  expect((fx.script - base.script) / fx.frames).toBeLessThan(4);
});
