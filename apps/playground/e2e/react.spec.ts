import { expect, test } from "@playwright/test";

type Rt = { bindings: number; nextId: number; live: number };
const rt = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const r = (
      globalThis as unknown as {
        [k: symbol]: { bindings: number; nextId: number; entries: unknown[] };
      }
    )[Symbol.for("poofy.runtime")];
    return {
      bindings: r?.bindings ?? 0,
      nextId: r?.nextId ?? 0,
      live: r?.entries.length ?? 0,
    } as Rt;
  });

test.beforeEach(async ({ page }) => {
  await page.goto("/react.html");
  await page.waitForSelector("#like");
});

test("re-renders with new inline options do not rebind", async ({ page }) => {
  const start = await rt(page);
  expect(start.bindings).toBe(4);
  const like = page.locator("#like");
  await like.click();
  await like.click();
  await expect(like).toHaveText("Like (2)");
  await page.locator('input[type="range"]').fill("30");
  expect((await rt(page)).nextId).toBe(start.nextId);
});

test("the slider's new count applies on the next press", async ({ page }) => {
  await page.locator('input[type="range"]').fill("30");
  const box = await page.locator("#confetti").boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.click(box.x + 40, box.y + box.height / 2);
  const total = await page.evaluate(
    () =>
      (globalThis as unknown as { [k: symbol]: { total: number } })[
        Symbol.for("poofy.runtime")
      ]?.total,
  );
  expect(total).toBeGreaterThanOrEqual(30);
});

test("unmounting during a hold ends the stream and removes the binding", async ({
  page,
}) => {
  const box = await page.locator("#hold").boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(400);
  expect((await rt(page)).bindings).toBe(4);
  await page.evaluate(() =>
    (document.getElementById("toggle") as HTMLButtonElement).click(),
  );
  await page.mouse.up();
  await expect.poll(async () => (await rt(page)).bindings).toBe(3);
  await expect.poll(async () => (await rt(page)).live, { timeout: 3000 }).toBe(0);
});
