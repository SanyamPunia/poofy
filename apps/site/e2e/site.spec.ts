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
  [6, "poof", false],
  [7, "burst", false],
  [8, "hearts", false],
] as const) {
  test(`the ${name} card plays its own effect`, async ({ page }) => {
    await page.goto("/");
    // The cards past the first six wait behind "Show more".
    if (index >= 6)
      await page.locator("#effects").getByRole("button", { name: /more/ }).click();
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

test("a hero tile sets the page effect and the choice survives a reload", async ({
  page,
}) => {
  await page.goto("/");
  const tile = page
    .locator("#hero")
    .getByRole("button", { name: "sparkle", exact: true });
  await tile.click();
  await expect(tile).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(tile).toHaveAttribute("aria-pressed", "true");
  await settle(page);
  await page.mouse.click(30, 400);
  expect(await live(page)).toBeGreaterThan(0);
});

test("the cursor pill shows once the hero is out of view", async ({ page }) => {
  await page.goto("/");
  const pill = page.locator("fieldset[aria-label='Cursor effect']").last();
  await expect(page.locator("fieldset[aria-label='Cursor effect']")).toHaveCount(1);
  await page.locator("#effects").scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 900);
  await expect(page.locator("fieldset[aria-label='Cursor effect']")).toHaveCount(2);
  await pill.getByRole("button", { name: "ripple" }).click();
  await expect(pill.getByRole("button", { name: "ripple" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("each effect card demos itself once it is in view", async ({ page }) => {
  // The demo skips automated browsers so other tests see only their own input.
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }),
  );
  await page.goto("/");
  await page.locator("#effects [data-fx-pad]").first().scrollIntoViewIfNeeded();
  // No input at all: the ghost cursor plays the effects.
  await expect.poll(() => live(page), { timeout: 5000 }).toBeGreaterThan(0);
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

test("each effect in the docs has a pad that plays it", async ({ page }) => {
  await page.goto("/docs");
  await pressIn(page, "#effects [data-fx-pad] >> nth=1", false);
  await expect.poll(() => live(page)).toBe(1);
});

test("the docs list every effect and every trigger", async ({ page }) => {
  await page.goto("/docs");
  for (const name of [
    "confetti",
    "ripple",
    "sparkle",
    "pop",
    "trail",
    "charge",
    "poof",
    "burst",
    "hearts",
    "bubbles",
  ]) {
    await expect(page.locator(`#effect-${name}`)).toBeVisible();
  }
  const triggers = page.locator("#triggers tbody tr");
  await expect(triggers).toHaveCount(11);
});

test("the registry serves each item with its source", async ({ request }) => {
  const res = await request.get("/r/confetti.json");
  expect(res.ok()).toBe(true);
  const item = await res.json();
  expect(item.registryDependencies[0]).toMatch(/\/r\/poofy\.json$/);
  expect(item.files[0].content).toContain("defineEffect");
});

test("an unknown page shows the 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  // The browser logs the document's own 404 as a console error. It is the
  // expected response here, so only that message is cleared.
  const errors = (page as unknown as { errors: string[] }).errors;
  errors.splice(0, errors.length, ...errors.filter((e) => !e.includes("status of 404")));
  await expect(page.getByRole("heading", { name: "This page went poof." })).toBeVisible();
});

test("a playground link cannot ask for more than the slider allows", async ({ page }) => {
  await page.goto("/playground?effect=confetti&count=100000000");
  const count = page.locator("#opt-count");
  const max = await count.getAttribute("max");
  await expect(count).toHaveValue(max ?? "");
  expect(Number(max)).toBeLessThan(1000);
});

test("the scoped quick start highlights only the line it adds", async ({ page }) => {
  await page.goto("/docs");
  const bars = page.locator("#quick-start [data-added-line]");
  await expect(bars).toHaveCount(1);
  await expect(bars).toHaveAttribute("data-added-line", "4");
  // The bar sits on the fourth line: the 16px padding plus three line heights.
  const { top, height } = await bars.evaluate((bar) => {
    const pre = bar.parentElement?.getBoundingClientRect();
    const box = bar.getBoundingClientRect();
    return { top: box.top - (pre?.top ?? 0), height: box.height };
  });
  expect(Math.abs(top - (16 + 3 * height))).toBeLessThan(1);
});

test("copy page puts the docs on the clipboard as Markdown", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Only Chromium grants clipboard reads to tests.");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs");
  await page.getByRole("button", { name: "Copy page" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const md = await page.evaluate(() => navigator.clipboard.readText());
  expect(md).toContain("# Docs");
  expect(md).toContain("## Quick start");
  expect(md).toContain('```js\nimport { poofy } from "@/lib/poofy";');
  expect(md).toContain("| Trigger | Kind | When it plays |");
  // The morphing code must not repeat its text.
  expect(md.match(/poofy\(confetti, \{ on: "click" \}\);/g)).toHaveLength(2);
});

test("a reload mid-page does not slide the nav highlight", async ({ page }) => {
  await page.goto("/docs");
  await page.locator("#effects").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.reload();
  // A slide shows the fill at in-between places on later frames. A move
  // into place, when the browser restores the scroll late, shows at most two.
  const tops = await page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const seen: number[] = [];
        const start = performance.now();
        const sample = () => {
          const fill = document.querySelector("aside [aria-current] > span");
          if (fill) seen.push(Math.round(fill.getBoundingClientRect().top));
          if (performance.now() - start < 600) requestAnimationFrame(sample);
          else resolve(seen);
        };
        requestAnimationFrame(sample);
      }),
  );
  expect(new Set(tops).size).toBeLessThanOrEqual(2);
});

test("an agent gets the reference without running the page", async ({ request }) => {
  const llms = await request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  const text = await llms.text();
  // The import paths are the ones the registry installs to, never a package name.
  expect(text).toContain('import { poofy } from "@/lib/poofy";');
  expect(text).not.toContain('from "poofy');
  expect(text).toContain("components.json");
  for (const name of ["confetti", "hearts", "bubbles", "burst"]) {
    expect(text).toContain(`### ${name}`);
  }

  const md = await request.get("/docs.md");
  expect(md.headers()["content-type"]).toContain("text/markdown");
  expect((await request.get("/robots.txt")).status()).toBe(200);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/docs");
});

test("the pages declare a canonical URL and the home page its schema", async ({
  page,
}) => {
  await page.goto("/docs");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/docs$/);
  await page.goto("/");
  const schema = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(schema ?? "{}")["@type"]).toBe("SoftwareSourceCode");
});
