import { expect, test } from "@playwright/test";

for (const path of ["/", "/docs", "/playground"]) {
  test(`${path} fits a phone with no sideways scroll`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 375, 640, 768, 1024, 320]) {
      await page.setViewportSize({ width, height: 740 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}

test("the mobile sheet waits for first use and stops animating when closed", async ({
  page,
}) => {
  await page.goto("/docs");
  const open = page.getByRole("button", { name: "Open menu" });
  await expect(open).toBeVisible();
  await expect(page.locator("#mobile-menu .menu-paper")).toHaveCount(0);
  const triggerBox = await open.boundingBox();
  await open.tap();
  const close = page.getByRole("button", { name: "Close menu" });
  // The two lines and the cross must pivot around the same point.
  await expect(close).toBeVisible();
  expect(await close.boundingBox()).toEqual(triggerBox);
  await close.tap();
  await expect(page.getByRole("dialog", { name: "Main menu" })).toBeHidden();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.querySelector("#mobile-menu")?.getAnimations({ subtree: true })
            .length ?? 0,
      ),
    )
    .toBe(0);
});

test("the mobile menu fits a narrow phone and jumps to Effects", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  const menu = page.getByRole("dialog", { name: "Main menu" });
  await open.tap();
  await expect(menu.getByRole("link")).toHaveText([
    "Effects",
    "Playground",
    "Docs",
    "GitHub",
  ]);
  const close = menu.getByRole("button", { name: "Close menu" });
  await expect(close).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await close.tap();
  await expect(menu).toBeHidden();
  await open.tap();
  await menu.getByRole("link", { name: "Effects" }).tap();
  await expect(menu).toBeHidden();
  await expect(page.locator("#effects")).toBeInViewport();
});

test("a menu link navigates once and Back returns to a closed menu", async ({ page }) => {
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  const menu = page.getByRole("dialog", { name: "Main menu" });
  await open.tap();
  await menu.getByRole("link", { name: "Docs" }).tap();
  await expect(page).toHaveURL("/docs");
  await page.goBack();
  await expect(page).toHaveURL("/");
  await expect(open).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeHidden();
});

test("the mobile menu links Docs, Playground and the home Effects section", async ({
  page,
}) => {
  await page.goto("/docs");
  const open = page.getByRole("button", { name: "Open menu" });
  const menu = page.getByRole("dialog", { name: "Main menu" });
  await open.tap();
  await menu.getByRole("link", { name: "Playground" }).tap();
  await expect(page).toHaveURL(/\/playground(\?|$)/);
  await expect(menu).toBeHidden();
  await open.tap();
  await menu.getByRole("link", { name: "Effects" }).tap();
  await expect(page).toHaveURL("/#effects");
  await expect(menu).toBeHidden();
  await expect(page.locator("#effects")).toBeInViewport();
});

test("the mobile menu dismisses on an outside tap or Escape", async ({ page }) => {
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  const menu = page.getByRole("dialog", { name: "Main menu" });
  await open.tap();
  await expect(menu).toBeVisible();
  await page.touchscreen.tap(12, 200);
  await expect(menu).toBeHidden();
  await open.press("Enter");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();
});

test("the compact menu leaves the page below it available for dismissal", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const menu = page.getByRole("dialog", { name: "Main menu" });
  await page.getByRole("button", { name: "Open menu" }).tap();
  await expect(menu.getByRole("link", { name: "GitHub" })).toBeInViewport();
  await page.touchscreen.tap(200, 500);
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL("/");
});

test("the menu reopens at the top after scrolling on a short screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 480, height: 275 });
  await page.goto("/");
  const menu = page.getByRole("dialog", { name: "Main menu" });
  const open = page.getByRole("button", { name: "Open menu" });
  await open.tap();
  const github = menu.getByRole("link", { name: "GitHub" });
  await github.scrollIntoViewIfNeeded();
  await expect(github).toBeInViewport({ ratio: 1 });
  await page.touchscreen.tap(20, 190);
  await expect(menu).toBeHidden();
  await open.tap();
  await expect(menu.getByRole("button", { name: "Close menu" })).toBeInViewport({
    ratio: 1,
  });
});

test("the phone headline fits two lines and the footer stays clear", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const lines = await page
    .locator("h1")
    .evaluate(
      (h) =>
        h.getBoundingClientRect().height /
        Number.parseFloat(getComputedStyle(h).lineHeight),
    );
  expect(Math.round(lines)).toBe(2);
  const pickers = page.locator("fieldset[aria-label='Cursor effect']");
  await page.locator("#effects").evaluate((el) => el.scrollIntoView());
  await page.evaluate(() => window.scrollBy(0, 160));
  await expect(pickers).toHaveCount(2);
  await page.locator("footer").evaluate((el) => el.scrollIntoView());
  await expect(pickers).toHaveCount(1);
});

test("phone reference rows and the landscape docs menu fit the viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/docs");
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page
      .locator("table")
      .evaluateAll((tables) =>
        tables.every((t) => t.scrollWidth <= (t.parentElement?.clientWidth ?? 0)),
      ),
  ).toBe(true);
  await page.setViewportSize({ width: 667, height: 320 });
  await page.getByRole("button", { name: /On this page/ }).tap();
  const menu = page.locator("#docs-jump-list");
  await expect(menu).toBeInViewport({ ratio: 1 });
  const last = menu.getByRole("link").last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
});

test("playground tabs leave room for copy and the landscape pad stays compact", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/playground");
  const tabs = page.locator("fieldset[aria-label='Code flavor']");
  await expect(tabs).toBeAttached();
  expect(await tabs.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.setViewportSize({ width: 667, height: 320 });
  const pad = page.locator("main [data-fx-pad]").first();
  expect(
    await pad.evaluate((el) => el.getBoundingClientRect().height),
  ).toBeLessThanOrEqual(80);
});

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
