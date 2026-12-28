import { expect, test } from "@playwright/test";

for (const path of ["/", "/docs", "/playground"]) {
  test(`${path} fits a phone with no sideways scroll`, async ({ page }) => {
    await page.goto(path);
    const { scroll, width } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: document.documentElement.clientWidth,
    }));
    expect(scroll).toBe(width);
  });
}

test("a tap on a critter plays its effect", async ({ page }) => {
  await page.goto("/");
  const sticker = page.locator("[data-fx-pad]").first();
  await sticker.scrollIntoViewIfNeeded();
  const box = await sticker.boundingBox();
  if (!box) throw new Error("no box");
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 3);
  // The click a tap makes arrives after the tap returns.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (globalThis as unknown as { [k: symbol]: { entries: unknown[] } | undefined })[
            Symbol.for("poofy.runtime")
          ]?.entries.length ?? 0,
      ),
    )
    .toBe(1);
});

test("the docs menu names the section and jumps to another", async ({ page }) => {
  await page.goto("/docs");
  const bar = page.getByRole("button", { name: /On this page/ });
  await expect(bar).toContainText("Install");
  await bar.click();
  await page.locator("#docs-jump-list").getByRole("link", { name: "Stopping" }).click();
  await expect(page.locator("#docs-jump-list")).toHaveCount(0);
  await expect(bar).toContainText("Stopping");
});
