import { expect, type Locator, type Page, test } from "@playwright/test";

type ProbeWindow = Window & { bubbleColors: string[] };

async function idle(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (globalThis as unknown as { [key: symbol]: { entries: unknown[] } })[
            Symbol.for("poofy.runtime")
          ]?.entries.length ?? 0,
      ),
    )
    .toBe(0);
}

test.beforeEach(async ({ page }) => {
  // Record actual canvas output, not just the CSS color or event target.
  await page.addInitScript(() => {
    const probe = window as unknown as ProbeWindow;
    probe.bubbleColors = [];
    const stroke = CanvasRenderingContext2D.prototype.stroke;
    CanvasRenderingContext2D.prototype.stroke = function (...args: unknown[]) {
      const color = String(this.strokeStyle);
      if (!probe.bubbleColors.includes(color)) probe.bubbleColors.push(color);
      Reflect.apply(stroke, this, args);
    };
  });
});

async function checkSwipes(page: Page, pad: Locator, explicitColor?: string) {
  await pad.scrollIntoViewIfNeeded();
  const label = pad
    .locator(":scope > span, :scope > p")
    .filter({ hasText: "Move around" })
    .first();
  await expect(label).toBeVisible();
  const expected = await pad.evaluate((el, color) => {
    const g = document.createElement("canvas").getContext("2d");
    if (!g) throw new Error("No canvas context");
    g.strokeStyle = color ?? getComputedStyle(el).color;
    return g.strokeStyle;
  }, explicitColor);

  // Restart from the label after an idle pause, then leave and re-enter
  // directly over it. Both used to pick up the gray instructional text.
  for (const restart of ["idle", "reenter"] as const) {
    await page.mouse.move(0, 0);
    await idle(page);
    const box = await pad.boundingBox();
    const text = await label.boundingBox();
    if (!box || !text) throw new Error("Demo pad or instruction has no box");
    const x = text.x + text.width / 2;
    const y = text.y + text.height / 2;
    if (restart === "idle") {
      await page.mouse.move(x, y);
      await idle(page);
    }
    await page.evaluate(() => {
      (window as unknown as ProbeWindow).bubbleColors = [];
    });
    await page.mouse.move(x + 1, y);
    await page.mouse.move(box.x + box.width - 12, box.y + 24, { steps: 12 });
    await page.mouse.move(box.x + 12, box.y + box.height - 12, { steps: 12 });
    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as ProbeWindow).bubbleColors.length),
      )
      .toBeGreaterThan(0);
    await page.mouse.move(0, 0);
    await idle(page);
    expect(
      await page.evaluate(() => (window as unknown as ProbeWindow).bubbleColors),
    ).toEqual([expected]);
  }
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test("bubbles card keeps its color when swipes start over the hint", async ({
      page,
    }) => {
      await page.goto("/");
      const effects = page.locator("#effects");
      await effects.getByRole("button", { name: /more/ }).click();
      const card = effects
        .locator("article")
        .filter({ has: page.getByRole("heading", { name: "bubbles", exact: true }) });
      await checkSwipes(page, card.locator("[data-fx-pad]"));
    });

    test("bubbles playground keeps its color over the hint", async ({ page }) => {
      await page.goto("/playground?effect=bubbles&on=move");
      await checkSwipes(page, page.locator("[data-fx-pad]"));
    });

    test("bubbles docs demo keeps its color over the hint", async ({ page }) => {
      await page.goto("/docs#effect-bubbles");
      const section = page.locator("#effect-bubbles").locator("..");
      await checkSwipes(page, section.locator("[data-fx-pad]"));
    });

    test("bubbles trigger lab keeps its color over the hint", async ({ page }) => {
      await page.goto("/");
      const lab = page.locator("section").filter({
        has: page.getByRole("heading", { name: "Every way a mouse says hi." }),
      });
      await lab.getByRole("button", { name: /more/ }).click();
      await lab.getByRole("button", { name: "bubbles", exact: true }).click();
      await lab.getByRole("button", { name: "move", exact: true }).click();
      await checkSwipes(page, lab.locator("[data-fx-pad]"));
    });
  });
}

test("an explicit playground color still overrides the pad color", async ({ page }) => {
  await page.goto("/playground?effect=bubbles&on=move&color=%23efb45c");
  await checkSwipes(page, page.locator("[data-fx-pad]"), "#efb45c");
});
