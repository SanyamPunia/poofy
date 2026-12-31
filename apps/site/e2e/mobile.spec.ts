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
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
  const triggerBox = await open.boundingBox();
  await open.tap();
  const close = page.getByRole("button", { name: "Close menu" });
  // The close button takes the menu button's exact spot.
  await expect(close).toBeVisible();
  await expect.poll(() => close.boundingBox()).toEqual(triggerBox);
  await close.tap();
  await expect(page.getByRole("dialog", { name: "Main menu" })).toBeHidden();
  // Closed means unmounted: nothing left to lay out or animate.
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
});

test("the mobile menu fits a narrow phone and jumps to Effects", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  const menu = page.getByRole("dialog", { name: "Main menu" });
  await open.tap();
  await expect(menu.getByRole("link")).toHaveText([
    "poofy",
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

test("the menu logo sits on the header logo and goes home", async ({ page }) => {
  await page.goto("/docs");
  const header = page.locator("header").getByRole("link", { name: "poofy" });
  const headerBox = await header.boundingBox();
  const menu = page.getByRole("dialog", { name: "Main menu" });
  await page.getByRole("button", { name: "Open menu" }).tap();
  const logo = menu.getByRole("link", { name: "poofy" });
  await expect.poll(() => logo.boundingBox()).toEqual(headerBox);
  await logo.tap();
  await expect(page).toHaveURL("/");
  await expect(menu).toBeHidden();
});

test("the mobile menu closes from its button or Escape", async ({ page }) => {
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  const menu = page.getByRole("dialog", { name: "Main menu" });
  await open.tap();
  await expect(menu).toBeVisible();
  await menu.getByRole("button", { name: "Close menu" }).tap();
  await expect(menu).toBeHidden();
  await open.press("Enter");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();
});

test("the menu is a full-width sheet with no title row of its own", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const menu = page.getByRole("dialog", { name: "Main menu" });
  await page.getByRole("button", { name: "Open menu" }).tap();
  await expect(menu).toBeVisible();
  const viewport = page.viewportSize();
  await expect
    .poll(() => menu.boundingBox())
    .toEqual({ x: 0, y: 0, width: viewport?.width, height: viewport?.height });
  // The name is for screen readers only. No visible "Menu" heading.
  const title = await menu.getByText("Main menu").boundingBox();
  expect(title?.width).toBeLessThanOrEqual(1);
  await expect(menu.getByRole("link", { name: "GitHub" })).toBeInViewport({ ratio: 1 });
});

test("on a short screen the links scroll and the close button and GitHub stay put", async ({
  page,
}) => {
  await page.setViewportSize({ width: 480, height: 275 });
  await page.goto("/");
  const menu = page.getByRole("dialog", { name: "Main menu" });
  const open = page.getByRole("button", { name: "Open menu" });
  await open.tap();
  const docs = menu.getByRole("link", { name: "Docs" });
  await docs.scrollIntoViewIfNeeded();
  await expect(docs).toBeInViewport({ ratio: 1 });
  await expect(menu.getByRole("link", { name: "GitHub" })).toBeInViewport({ ratio: 1 });
  await menu.getByRole("button", { name: "Close menu" }).tap();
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

test("the trigger lab lines up its controls with the pad and puts the pad before the code", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const lab = page.locator("#lab-effects").locator("xpath=ancestor::fieldset[1]/..");
  const pad = page
    .locator("section [data-fx-pad]")
    .filter({ hasText: /Played|Nothing yet/ });
  const code = lab.locator("[data-code-lang]").first();
  const effects = page.locator("#lab-effects");
  await effects.scrollIntoViewIfNeeded();
  const [padBox, codeBox, effectsBox] = await Promise.all([
    pad.boundingBox(),
    code.boundingBox(),
    effects.boundingBox(),
  ]);
  expect(effectsBox?.x).toBe(padBox?.x);
  expect(padBox && codeBox && padBox.y < codeBox.y).toBe(true);
});

test("the finale marks clear the heading and the buttons stay on one line at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const finale = page.locator("main [data-fx-pad].bg-inverse");
  await finale.scrollIntoViewIfNeeded();
  const overlaps = await finale.evaluate((card) => {
    const boxes = (sel: string) =>
      [...card.querySelectorAll(sel)].map((el) => el.getBoundingClientRect());
    const marks = boxes(":scope > svg, :scope > span, :scope > div[aria-hidden]").filter(
      (b) => b.width <= 64,
    );
    const text = boxes("h2, p, a");
    return marks.some((m) =>
      text.some(
        (t) =>
          m.left < t.right && t.left < m.right && m.top < t.bottom && t.top < m.bottom,
      ),
    );
  });
  expect(overlaps).toBe(false);
  // A label that wrapped would overflow its fixed-height button or the card.
  const card = await finale.boundingBox();
  for (const link of await finale.getByRole("link").all()) {
    const fits = await link.evaluate((a) => a.scrollWidth <= a.clientWidth);
    const box = await link.boundingBox();
    expect(fits).toBe(true);
    expect(
      box && card && box.x >= card.x && box.x + box.width <= card.x + card.width,
    ).toBe(true);
  }
});

for (const width of [320, 390, 560, 768, 1024]) {
  test(`hero tiles use the expected columns at ${width}px with the list open`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("button[aria-controls=hero-tiles]").click();
    const tiles = page.locator("#hero-tiles button");
    await expect(tiles).toHaveCount(10);
    const rowsOf = () =>
      tiles.evaluateAll((els) => {
        const count = new Map<number, number>();
        for (const el of els) {
          const top = Math.round(el.getBoundingClientRect().top);
          count.set(top, (count.get(top) ?? 0) + 1);
        }
        return [...count.values()];
      });
    await expect.poll(rowsOf).toEqual(width < 560 ? [3, 3, 3, 1] : [5, 5]);
  });
}

test("opening the hero tiles on a wide screen leaves the first row where it was", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const tiles = page.locator("#hero-tiles button:visible");
  await expect(tiles).toHaveCount(5);
  const toggle = page.locator("button[aria-controls=hero-tiles]");
  await expect(toggle).toHaveText("Show 5 more");
  const firstRow = () =>
    tiles.evaluateAll((els) =>
      els.slice(0, 5).map((el) => {
        const b = el.getBoundingClientRect();
        return [Math.round(b.x), Math.round(b.y + window.scrollY)];
      }),
    );
  const before = await firstRow();
  await toggle.click();
  await expect(tiles).toHaveCount(10);
  expect(await firstRow()).toEqual(before);
});

test("opening the hero tiles on a phone leaves the first six where they were", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const tiles = page.locator("#hero-tiles button");
  await expect(tiles).toHaveCount(6);
  const before = await tiles.evaluateAll((els) =>
    els.map((el) => {
      const b = el.getBoundingClientRect();
      return [Math.round(b.x), Math.round(b.y + window.scrollY)];
    }),
  );
  await page.locator("button[aria-controls=hero-tiles]").click();
  await expect(tiles).toHaveCount(10);
  const after = await tiles.evaluateAll((els) =>
    els.slice(0, 6).map((el) => {
      const b = el.getBoundingClientRect();
      return [Math.round(b.x), Math.round(b.y + window.scrollY)];
    }),
  );
  expect(after).toEqual(before);
});
