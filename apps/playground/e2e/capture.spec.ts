import { expect, test } from "@playwright/test";
import { bind, open, record } from "./util";

test.beforeEach(async ({ page }) => open(page));

test("with a real drag library that captures the pointer, drag and window move keep working", async ({
  page,
}) => {
  const drag = await bind(page, "trail", { on: "drag", target: "#drag" });
  const leave = await bind(page, "dot", { on: "leave", target: "#drag" });
  const move = await bind(page, "trail", { on: "move" });
  const box = await page.locator("#drag").boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 320, box.y + 60, { steps: 20 });
  const during = await record(page, leave);
  await page.mouse.up();

  // The library still moved the element: nothing in poofy blocked it.
  const transform = await page
    .locator("#drag")
    .evaluate((el) => (el as HTMLElement).style.transform);
  expect(transform).toContain("translate(");

  const d = await record(page, drag);
  expect(d.create).toBe(1);
  expect(d.update).toBeGreaterThan(30);
  expect(d.end).toBe(1);
  expect((await record(page, move)).update).toBeGreaterThan(30);
  // The element moves with the pointer, so the pointer never leaves it during the drag.
  expect(during.create).toBe(0);
});

test("pointer capture by the page itself does not break drag", async ({ page }) => {
  await page.evaluate(() => {
    const zone = document.getElementById("zone");
    zone?.addEventListener("pointerdown", (e) => zone.setPointerCapture(e.pointerId));
  });
  const drag = await bind(page, "trail", { on: "drag", target: "#zone" });
  const leave = await bind(page, "dot", { on: "leave", target: "#zone" });
  const box = await page.locator("#zone").boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x + 50, box.y + 50);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width + 200, box.y + 50, { steps: 20 });
  // While captured, the pointer counts as over the capturing element.
  expect((await record(page, leave)).create).toBe(0);
  await page.mouse.up();
  const d = await record(page, drag);
  expect(d.create).toBe(1);
  expect(d.update).toBeGreaterThan(30);
  expect(d.end).toBe(1);
});
