import { expect, test } from "@playwright/test";
import { bind, center, open, painted, record, settled, state, stop } from "./util";

test.beforeEach(async ({ page }) => open(page));

const ZONE = "#zone";

for (const name of ["confetti", "ripple", "sparkle", "pop"]) {
  test(`${name} paints at the pointer on a real click, then the canvas goes idle`, async ({
    page,
  }) => {
    const id = await bind(page, name, { on: "down", target: ZONE });
    const c = await center(page, ZONE);
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(120);
    expect(await painted(page, c.x, c.y, 60)).toBeGreaterThan(10);
    // Nothing far away.
    expect(await painted(page, c.x + 150, c.y, 20)).toBe(0);
    await settled(page);
    expect((await state(page)).canvas?.width).toBe(0);
    await stop(page, id);
    expect((await state(page)).canvas).toBe(null);
    expect((await record(page, id)).create).toBe(1);
  });
}

test("trail paints along a real mouse path", async ({ page }) => {
  await bind(page, "trail", { on: "move", target: ZONE });
  const box = await page.locator(ZONE).boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x + 20, box.y + 130);
  await page.mouse.move(box.x + 220, box.y + 130, { steps: 12 });
  expect(await painted(page, box.x + 200, box.y + 130, 12)).toBeGreaterThan(5);
  await settled(page);
});

test("charge paints its ring while held and its release after", async ({ page }) => {
  await bind(page, "charge", { on: "hold", target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.waitForTimeout(700);
  expect(await painted(page, c.x, c.y, 30)).toBeGreaterThan(20);
  await page.mouse.up();
  await page.waitForTimeout(60);
  expect(await painted(page, c.x, c.y, 60)).toBeGreaterThan(5);
  await settled(page);
});

test("the dirty-rect clear leaves no ghost pixels", async ({ page }) => {
  await bind(page, "confetti", { on: "down", target: ZONE });
  const c = await center(page, ZONE);
  for (let i = 0; i < 6; i++) {
    await page.mouse.move(c.x - 120 + i * 50, c.y);
    await page.mouse.down();
    await page.mouse.up();
  }
  await page.waitForTimeout(150);
  await bind(page, "dot", { on: "up", target: "#text", options: { life: 5000 } });
  const t = await center(page, "#text");
  // A long-lived effect keeps the canvas allocated after the bursts finish.
  await page.mouse.move(t.x, t.y);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForFunction(() => window.harness.state().live === 1, null, {
    timeout: 5000,
  });
  expect(await painted(page, c.x, c.y, 150)).toBe(0);
});
