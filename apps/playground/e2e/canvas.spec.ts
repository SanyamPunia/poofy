import { expect, test } from "@playwright/test";
import { bind, center, open, settled, state } from "./util";

for (const dpr of [1, 2, 3]) {
  test(`canvas resolution at devicePixelRatio ${dpr} is capped at 2`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      deviceScaleFactor: dpr,
      viewport: { width: 800, height: 600 },
    });
    const page = await context.newPage();
    await open(page);
    await bind(page, "dot", { on: "down", options: { life: 60000 } });
    await page.mouse.click(100, 100);
    const s = await state(page);
    expect(s.dpr).toBe(Math.min(dpr, 2));
    expect(s.canvas?.width).toBe(800 * Math.min(dpr, 2));
    expect(s.canvas?.cssWidth).toBe(800);
    await context.close();
  });
}

test("the canvas follows a viewport resize while effects are live", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await open(page);
  await bind(page, "dot", { on: "down", options: { life: 60000 } });
  await page.mouse.click(100, 100);
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.waitForFunction(() => window.harness.state().canvas?.cssWidth === 1000);
});

test("idle releases the canvas memory, the last stop removes it", async ({ page }) => {
  await open(page);
  const id = await page.evaluate(() =>
    window.harness.bind("confetti", { on: "down", target: "#zone" }),
  );
  expect((await state(page)).canvas).toBe(null);
  const c = await center(page, "#zone");
  await page.mouse.click(c.x, c.y);
  expect((await state(page)).canvas?.width).toBeGreaterThan(0);
  await settled(page);
  const idle = await state(page);
  expect(idle.canvas?.width).toBe(0);
  expect(idle.canvas?.height).toBe(0);
  await page.evaluate((i) => window.harness.stop(i), id);
  expect((await state(page)).canvas).toBe(null);
  expect(await page.locator("canvas").count()).toBe(0);
});
