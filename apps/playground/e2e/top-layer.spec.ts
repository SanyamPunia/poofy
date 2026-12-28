import { expect, test } from "@playwright/test";
import { bind, center, open, screenPixel, state } from "./util";

test.beforeEach(async ({ page }) => open(page));

const RED = [255, 0, 0];
const near = (a: number[], b: number[]) =>
  b.every((v, i) => Math.abs(v - (a[i] ?? -1)) <= 3);

test("an effect paints above a modal dialog opened after the canvas", async ({
  page,
}) => {
  await bind(page, "dot", { on: "down", options: { size: 30, life: 60000 } });
  // The first press creates the canvas before the dialog exists.
  await page.mouse.click(5, 5);
  await page.evaluate(() =>
    (document.getElementById("dialog") as HTMLDialogElement).showModal(),
  );
  const c = await center(page, "#in-dialog");
  // The dialog is white where we will press.
  expect(near(await screenPixel(page, c.x, c.y), [255, 255, 255])).toBe(true);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(80);
  expect(near(await screenPixel(page, c.x, c.y), RED)).toBe(true);
  expect((await state(page)).canvas?.popoverOpen).toBe(true);
});

test("an effect paints above a popover opened after the canvas", async ({ page }) => {
  await bind(page, "dot", { on: "down", options: { size: 30, life: 60000 } });
  await page.mouse.click(5, 5);
  await page.evaluate(() => document.getElementById("pop")?.showPopover());
  const c = await center(page, "#pop");
  expect(near(await screenPixel(page, c.x, c.y), [0, 255, 0])).toBe(true);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(80);
  expect(near(await screenPixel(page, c.x, c.y), RED)).toBe(true);
});

test("the canvas never takes pointer input from the page", async ({ page }) => {
  await bind(page, "dot", { on: "down", options: { size: 60, life: 60000 } });
  const c = await center(page, "#kbd");
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.up();
  // The button under a live effect still receives the click.
  const clicked = page.evaluate(
    () =>
      new Promise<boolean>((resolve) =>
        document.getElementById("kbd")?.addEventListener("click", () => resolve(true)),
      ),
  );
  await page.mouse.click(c.x, c.y);
  expect(await clicked).toBe(true);
});
