import { expect, test } from "@playwright/test";
import { bind, open, pixel, record, screenPixel, state } from "./util";

test.beforeEach(async ({ page }) => open(page));

const RED = [255, 0, 0];
const near = (a: number[], b: number[]) =>
  b.every((v, i) => Math.abs(v - (a[i] ?? -1)) <= 3);

async function press(page: import("@playwright/test").Page, x: number, y: number) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(60);
}

test("the canvas sits at the viewport origin when body has margin and padding", async ({
  page,
}) => {
  await page.evaluate(() => {
    document.body.style.margin = "40px";
    document.body.style.paddingLeft = "30px";
  });
  await bind(page, "dot", { on: "down", options: { size: 20, life: 60000 } });
  await press(page, 600, 450);
  const box = await page.locator("canvas").boundingBox();
  expect(box?.x).toBe(0);
  expect(box?.y).toBe(0);
  // What the screen shows at the pointer is the dot, not an offset copy.
  expect(near(await screenPixel(page, 600, 450), RED)).toBe(true);
});

test("effects still show after the page swaps <body>, as Turbo and htmx do", async ({
  page,
}) => {
  await bind(page, "dot", { on: "down", options: { size: 20, life: 60000 } });
  await press(page, 100, 500);
  await page.evaluate(() => {
    const next = document.createElement("body");
    next.style.margin = "0";
    next.innerHTML = "<p>next page</p>";
    document.body.replaceWith(next);
  });
  await press(page, 600, 450);
  expect((await state(page)).canvas?.connected).toBe(true);
  expect(near(await screenPixel(page, 600, 450), RED)).toBe(true);
});

test("currentColor is the color of the element the event came from", async ({ page }) => {
  await page.evaluate(() => {
    const a = document.createElement("a");
    a.id = "blue";
    a.href = "#";
    a.textContent = "blue link";
    a.style.cssText =
      "position:absolute;left:600px;top:400px;width:200px;height:100px;display:block;color:rgb(0,0,255)";
    a.addEventListener("click", (e) => e.preventDefault());
    document.body.appendChild(a);
  });
  // Bound on window, so the binding's own scope is body, which is black.
  await bind(page, "dot", {
    on: "down",
    options: { color: "currentColor", size: 20, life: 60000 },
  });
  await press(page, 700, 450);
  expect(await pixel(page, 700, 450)).toEqual([0, 0, 255, 255]);
  await press(page, 300, 600);
  expect(await pixel(page, 300, 600)).toEqual([0, 0, 0, 255]);
});

test("a press on an input resolves currentColor at the input or its wrapper, never the page", async ({
  page,
}) => {
  await page.evaluate(() => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:absolute;left:600px;top:400px;color:rgb(0,0,255)";
    wrap.innerHTML = '<input style="width:200px;height:40px;color:rgb(0,128,0)">';
    document.body.appendChild(wrap);
  });
  await bind(page, "dot", {
    on: "down",
    options: { color: "currentColor", size: 10, life: 60000 },
  });
  await press(page, 700, 420);
  // Chromium and Firefox cannot compute a style inside an input, so the
  // wrapper answers. WebKit answers from the input itself.
  expect([
    [0, 0, 255, 255],
    [0, 128, 0, 255],
  ]).toContainEqual(await pixel(page, 700, 420));
});

test("a wheel gesture ends when the window loses focus", async ({ page }) => {
  const id = await bind(page, "trail", { on: "wheel" });
  await page.mouse.move(400, 300);
  await page.mouse.wheel(0, 40);
  await expect.poll(async () => (await record(page, id)).create).toBe(1);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  expect((await record(page, id)).end).toBe(1);
});
