import { expect, test } from "@playwright/test";
import { bind, center, open, record } from "./util";

test.beforeEach(async ({ page }) => open(page));

const ZONE = "#zone";

for (const key of ["Meta", "Control", "Alt"]) {
  test(`${key}+click is skipped`, async ({ page }) => {
    const id = await bind(page, "dot", { on: ["click", "down"], target: ZONE });
    const c = await center(page, ZONE);
    await page.keyboard.down(key);
    await page.mouse.click(c.x, c.y);
    await page.keyboard.up(key);
    expect((await record(page, id)).create).toBe(0);
  });
}

test("shift+click still fires", async ({ page }) => {
  const id = await bind(page, "dot", { on: "click", target: ZONE });
  const c = await center(page, ZONE);
  await page.keyboard.down("Shift");
  await page.mouse.click(c.x, c.y);
  await page.keyboard.up("Shift");
  expect((await record(page, id)).create).toBe(1);
});

test("the click that ends a text selection is skipped", async ({ page }) => {
  const id = await bind(page, "dot", { on: ["click", "up"], target: "#text" });
  const box = await page.locator("#text").boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x + 2, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 10, box.y + 8, { steps: 8 });
  await page.mouse.up();
  expect(
    await page.evaluate(() => getSelection()?.toString().length ?? 0),
  ).toBeGreaterThan(0);
  expect((await record(page, id)).create).toBe(0);
  // Chromium and WebKit clear a selection after the click that presses on it,
  // and Firefox on the press. So the first click may be skipped. The next fires.
  await page.mouse.click(box.x + 20, box.y + 8);
  await page.mouse.click(box.x + 40, box.y + 8);
  expect((await record(page, id)).create).toBeGreaterThan(0);
});

test("a control inside the target is skipped through CONTROLS", async ({ page }) => {
  const id = await bind(page, "dot", { on: "click", target: ZONE, skipControls: true });
  await page.click("#zone button");
  expect((await record(page, id)).create).toBe(0);
  const c = await center(page, ZONE);
  await page.mouse.click(c.x, c.y);
  expect((await record(page, id)).create).toBe(1);
});

test("keyboard activation does not fire click", async ({ page }) => {
  const id = await bind(page, "dot", { on: "click", target: "#kbd" });
  await page.focus("#kbd");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  expect((await record(page, id)).create).toBe(0);
});

test("reduced motion skips, and turning it off applies at once", async ({ page }) => {
  const id = await bind(page, "dot", { on: "click", target: ZONE });
  const c = await center(page, ZONE);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.click(c.x, c.y);
  expect((await record(page, id)).create).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.mouse.click(c.x, c.y);
  expect((await record(page, id)).create).toBe(1);
});

test("skip.reducedMotion false plays under reduced motion", async ({ page }) => {
  const id = await bind(page, "dot", {
    on: "click",
    target: ZONE,
    skip: { reducedMotion: false },
  });
  const c = await center(page, ZONE);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.click(c.x, c.y);
  expect((await record(page, id)).create).toBe(1);
});

test("forced colors skips", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  const supported = await page.evaluate(
    () => matchMedia("(forced-colors: active)").matches,
  );
  test.skip(!supported, "this engine does not emulate forced colors");
  const id = await bind(page, "dot", { on: "click", target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.click(c.x, c.y);
  expect((await record(page, id)).create).toBe(0);
});

test("the page's own handlers still run, and nothing is prevented", async ({ page }) => {
  await bind(page, "dot", { on: ["down", "click", "drag", "move", "up"], target: ZONE });
  await page.evaluate(() => {
    const seen: string[] = [];
    (window as unknown as { seen: string[] }).seen = seen;
    for (const type of ["pointerdown", "pointermove", "pointerup", "click"]) {
      window.addEventListener(type, (e) => seen.push(`${type}:${e.defaultPrevented}`));
    }
  });
  const c = await center(page, ZONE);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.move(c.x + 30, c.y, { steps: 3 });
  await page.mouse.up();
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  expect(seen.some((s) => s.startsWith("pointerdown"))).toBe(true);
  expect(seen.some((s) => s.startsWith("click"))).toBe(true);
  expect(seen.filter((s) => s.endsWith("true"))).toEqual([]);
});

test("a wheel binding does not block page scrolling", async ({ page }) => {
  await bind(page, "trail", { on: "wheel" });
  const c = await center(page, ZONE);
  await page.mouse.move(c.x, c.y);
  await page.mouse.wheel(0, 300);
  await page.waitForFunction(() => window.scrollY > 0, null, { timeout: 3000 });
});
