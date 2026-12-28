import { expect, type Page, test } from "@playwright/test";

const live = (page: Page) =>
  page.evaluate(
    () =>
      (globalThis as unknown as { [k: symbol]: { entries: unknown[] } | undefined })[
        Symbol.for("poofy.runtime")
      ]?.entries.length ?? 0,
  );

const settle = (page: Page) => expect.poll(() => live(page), { timeout: 5000 }).toBe(0);

async function pressIn(page: Page, selector: string, hold: boolean) {
  const el = page.locator(selector).first();
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  if (!box) throw new Error(`${selector} has no box`);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3);
  await page.mouse.down();
  // A hold plays while the button is down, so it is checked before release.
  if (hold) await expect.poll(() => live(page)).toBe(1);
  await page.mouse.up();
}

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  (page as unknown as { errors: string[] }).errors = errors;
});

test.afterEach(async ({ page }) => {
  expect((page as unknown as { errors: string[] }).errors).toEqual([]);
});

test("a click on the page throws confetti, a click on a control does not", async ({
  page,
}) => {
  await page.goto("/");
  await page.mouse.click(30, 400);
  expect(await live(page)).toBeGreaterThan(0);
  await settle(page);
  await page.getByRole("link", { name: "Read the docs" }).first().hover();
  await page.mouse.down();
  await page.mouse.up();
  expect(await live(page)).toBe(0);
});

for (const [index, name, hold] of [
  [0, "confetti", false],
  [1, "ripple", false],
  [2, "sparkle", false],
  [3, "pop", false],
  [5, "charge", true],
] as const) {
  test(`the ${name} card plays its own effect`, async ({ page }) => {
    await page.goto("/");
    const pad = `#effects [data-fx-pad] >> nth=${index}`;
    await pressIn(page, pad, hold);
    // A click on a pad plays the pad's effect only, not the page confetti too.
    await expect.poll(() => live(page)).toBe(1);
  });
}

test("the trail card follows the pointer", async ({ page }) => {
  await page.goto("/");
  const pad = page.locator("#effects [data-fx-pad]").nth(4);
  await pad.scrollIntoViewIfNeeded();
  const box = await pad.boundingBox();
  if (!box) throw new Error("no box");
  // The trail ends 150 ms after the last move, so the pointer keeps moving
  // until the check passes.
  let x = 20;
  await page.mouse.move(box.x + x, box.y + 100);
  await expect
    .poll(async () => {
      x = x > 200 ? 20 : x + 30;
      await page.mouse.move(box.x + x, box.y + 110, { steps: 3 });
      return live(page);
    })
    .toBe(1);
});

test("the trigger lab plays on the chosen trigger and counts", async ({ page }) => {
  await page.goto("/");
  const lab = page.locator("section").filter({ hasText: "Every way a mouse says hi" });
  await lab.getByRole("button", { name: "dblclick", exact: true }).click();
  const pad = lab.locator("[data-fx-pad]");
  await pad.scrollIntoViewIfNeeded();
  const box = await pad.boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.click(box.x + 60, box.y + 60);
  await expect(pad).toContainText("Nothing yet");
  await page.mouse.dblclick(box.x + 60, box.y + 60);
  await expect(pad).toContainText("Played 1 time");
  await expect(lab.locator("pre")).toContainText('on: "dblclick"');
});

test("the playground reads and writes its state in the URL", async ({ page }) => {
  await page.goto("/playground?effect=pop&on=up&text=hey");
  await expect(page.locator("#opt-text")).toHaveValue("hey");
  await expect(page.getByRole("button", { name: "up", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("pre").first()).toContainText('text: "hey"');
  await page.getByRole("button", { name: "ripple" }).click();
  await expect(page).toHaveURL(/effect=ripple&on=down$/);
  await page.locator("#opt-radius").fill("60");
  await expect(page).toHaveURL(/radius=60/);
  await page.reload();
  await expect(page.locator("pre").first()).toContainText("radius: 60");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page).toHaveURL(/effect=ripple&on=down$/);
  await expect(page.getByRole("button", { name: "Reset" })).toBeDisabled();
});

test("text from the URL renders as text, never as markup", async ({ page }) => {
  await page.goto(
    `/playground?effect=pop&on=click&text=${encodeURIComponent("<img src=x onerror=window.pwned=1>")}`,
  );
  await expect(page.locator("pre").first()).toContainText("<img src=x");
  expect(await page.locator("pre img").count()).toBe(0);
  expect(
    await page.evaluate(() => (window as unknown as { pwned?: number }).pwned),
  ).toBeUndefined();
});

test("the docs list every effect and every trigger", async ({ page }) => {
  await page.goto("/docs");
  for (const name of ["confetti", "ripple", "sparkle", "pop", "trail", "charge"]) {
    await expect(page.locator(`#effect-${name}`)).toBeVisible();
  }
  const triggers = page.locator("#triggers tbody tr");
  await expect(triggers).toHaveCount(11);
});
