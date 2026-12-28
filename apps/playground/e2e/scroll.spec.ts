import { expect, test } from "@playwright/test";
import { bind, open, pixel } from "./util";

test.beforeEach(async ({ page }) => open(page));

test("a burst moves with the page when it scrolls", async ({ page }) => {
  await bind(page, "dot", { on: "down", options: { size: 12, life: 60000 } });
  await page.mouse.move(600, 400);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(60);
  expect(await pixel(page, 600, 400)).toEqual([255, 0, 0, 255]);
  await page.evaluate(() => window.scrollBy(0, 150));
  await page.waitForTimeout(80);
  expect(await pixel(page, 600, 250)).toEqual([255, 0, 0, 255]);
  expect(await pixel(page, 600, 400)).toEqual([0, 0, 0, 0]);
});

test("a stream stays with the pointer in the viewport when the page scrolls", async ({
  page,
}) => {
  await bind(page, "trail", { on: "drag", options: { width: 8, life: 60000 } });
  await page.mouse.move(500, 300);
  await page.mouse.down();
  await page.mouse.move(560, 300, { steps: 10 });
  await page.evaluate(() => window.scrollBy(0, 150));
  await page.waitForTimeout(80);
  const [, , , a] = await pixel(page, 540, 300);
  expect(a).toBeGreaterThan(0);
  await page.mouse.up();
});
