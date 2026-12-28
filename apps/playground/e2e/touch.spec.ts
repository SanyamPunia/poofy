import { expect, test } from "@playwright/test";
import { bind, center, open, record } from "./util";

test.beforeEach(async ({ page }) => open(page));

test("a tap fires down and click with pointer type touch", async ({ page }) => {
  const id = await bind(page, "dot", { on: ["down", "click"], target: "#zone" });
  const c = await center(page, "#zone");
  await page.touchscreen.tap(c.x, c.y);
  const r = await record(page, id);
  expect(r.triggers).toEqual(["down", "click"]);
  expect(r.pointerTypes).toEqual(["touch", "touch"]);
});

test("pointerTypes mouse ignores a tap", async ({ page }) => {
  const id = await bind(page, "dot", {
    on: ["down", "click"],
    target: "#zone",
    pointerTypes: ["mouse"],
  });
  const c = await center(page, "#zone");
  await page.touchscreen.tap(c.x, c.y);
  expect((await record(page, id)).create).toBe(0);
});
