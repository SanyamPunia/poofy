import { expect, test } from "@playwright/test";
import { bind, center, open, record } from "./util";

test.beforeEach(async ({ page }) => open(page));

const ZONE = "#zone";

test("click fires once per click", async ({ page }) => {
  const id = await bind(page, "dot", { on: "click", target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.click(c.x, c.y);
  await page.mouse.click(c.x + 30, c.y);
  expect((await record(page, id)).create).toBe(2);
});

test("a double click fires click once and dblclick once", async ({ page }) => {
  const id = await bind(page, "dot", { on: ["click", "dblclick"], target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.dblclick(c.x, c.y);
  expect((await record(page, id)).triggers).toEqual(["click", "dblclick"]);
});

test("rightclick fires on a real right click, not on a left click", async ({ page }) => {
  const id = await bind(page, "dot", { on: "rightclick", target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.click(c.x, c.y);
  await page.mouse.click(c.x, c.y, { button: "right" });
  expect((await record(page, id)).triggers).toEqual(["rightclick"]);
});

test("down and up fire on press and release", async ({ page }) => {
  const id = await bind(page, "dot", { on: ["down", "up"], target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.up();
  expect((await record(page, id)).triggers).toEqual(["down", "up"]);
});

test("enter and leave fire when the pointer crosses the edge", async ({ page }) => {
  const id = await bind(page, "dot", { on: ["enter", "leave"], target: ZONE });
  const box = await page.locator(ZONE).boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x - 20, box.y + 50);
  await page.mouse.move(box.x + 50, box.y + 50, { steps: 4 });
  await page.mouse.move(box.x + 100, box.y + 80, { steps: 4 });
  await page.mouse.move(box.x + box.width + 30, box.y + 80, { steps: 4 });
  expect((await record(page, id)).triggers).toEqual(["enter", "leave"]);
});

test("enter and leave with a selector target", async ({ page }) => {
  const id = await bind(page, "dot", { on: ["enter", "leave"], target: "#zone" });
  const box = await page.locator(ZONE).boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x - 20, box.y + 50);
  // Over the button inside the zone and back is not a crossing of the zone's edge.
  const b = await center(page, "#zone button");
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.mouse.move(box.x + 200, box.y + 150, { steps: 6 });
  await page.mouse.move(box.x + box.width + 30, box.y + 150, { steps: 4 });
  expect((await record(page, id)).triggers).toEqual(["enter", "leave"]);
});

test("move streams while the pointer moves, then ends when it rests", async ({
  page,
}) => {
  const id = await bind(page, "dot", { on: "move", target: ZONE });
  // A burst on a gesture plays at every spaced point, so count with a stream.
  await page.evaluate(() => 0);
  const stream = await bind(page, "trail", { on: "move", target: ZONE });
  const box = await page.locator(ZONE).boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x + 10, box.y + 100);
  await page.mouse.move(box.x + 310, box.y + 100, { steps: 20 });
  await page.waitForTimeout(300);
  const r = await record(page, stream);
  expect(r.create).toBe(1);
  expect(r.update).toBeGreaterThan(30);
  expect(r.end).toBe(1);
  // The burst version played at the spaced points: about one per 6 px.
  expect((await record(page, id)).create).toBeGreaterThan(30);
});

test("follow stays live through a pause and ends when the pointer leaves", async ({
  page,
}) => {
  const id = await bind(page, "chain", { on: "follow", target: ZONE });
  const box = await page.locator(ZONE).boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x + 10, box.y + 100);
  await page.mouse.move(box.x + 160, box.y + 100, { steps: 10 });
  // Five times the move trigger's idle timeout.
  await page.waitForTimeout(750);
  await page.mouse.move(box.x + 260, box.y + 120, { steps: 10 });
  let r = await record(page, id);
  expect(r.create).toBe(1);
  expect(r.end).toBe(0);
  expect(r.update).toBeGreaterThan(20);
  await page.mouse.move(box.x + box.width + 40, box.y + 120, { steps: 4 });
  r = await record(page, id);
  expect(r.end).toBe(1);
});

test("a burst on follow is ignored", async ({ page }) => {
  const id = await bind(page, "dot", { on: "follow", target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.move(c.x, c.y);
  await page.mouse.move(c.x + 60, c.y, { steps: 6 });
  expect((await record(page, id)).create).toBe(0);
});

test("drag streams from the press past the threshold until release", async ({ page }) => {
  const id = await bind(page, "trail", { on: "drag", target: ZONE });
  const box = await page.locator(ZONE).boundingBox();
  if (!box) throw new Error("no box");
  await page.mouse.move(box.x + 20, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + 22, box.y + 100);
  expect((await record(page, id)).create).toBe(0);
  await page.mouse.move(box.x + 300, box.y + 120, { steps: 15 });
  // It follows the pointer out of the target.
  await page.mouse.move(box.x + box.width + 200, box.y + 120, { steps: 10 });
  await page.mouse.up();
  const r = await record(page, id);
  expect(r.create).toBe(1);
  expect(r.update).toBeGreaterThan(40);
  expect(r.end).toBe(1);
});

test("a click is not a drag", async ({ page }) => {
  const id = await bind(page, "trail", { on: "drag", target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.click(c.x, c.y);
  expect((await record(page, id)).create).toBe(0);
});

test("hold starts after a short press, reports progress, ends on release", async ({
  page,
}) => {
  const id = await bind(page, "charge", { on: "hold", target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.waitForTimeout(80);
  expect((await record(page, id)).create).toBe(0);
  await page.waitForTimeout(500);
  await page.mouse.up();
  const r = await record(page, id);
  expect(r.create).toBe(1);
  expect(r.update).toBeGreaterThan(5);
  expect(r.end).toBe(1);
});

test("a hold that moves away ends", async ({ page }) => {
  const id = await bind(page, "charge", { on: "hold", target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.waitForTimeout(300);
  await page.mouse.move(c.x + 40, c.y, { steps: 4 });
  expect((await record(page, id)).end).toBe(1);
  await page.mouse.up();
});

test("wheel streams while the wheel turns, then ends after a pause", async ({ page }) => {
  const id = await bind(page, "trail", { on: "wheel", target: ZONE });
  const c = await center(page, ZONE);
  await page.mouse.move(c.x, c.y);
  await page.mouse.wheel(0, 40);
  await page.mouse.wheel(0, 40);
  await page.waitForTimeout(300);
  const r = await record(page, id);
  expect(r.create).toBe(1);
  expect(r.end).toBe(1);
});

test("the real playground trigger grid fires each tile once", async ({ page }) => {
  await page.goto("/");
  await page.locator("#triggers").scrollIntoViewIfNeeded();
  const m = page.mouse;
  const tile = async (id: string) => {
    const b = await page.locator(`#t-${id}`).boundingBox();
    if (!b) throw new Error(id);
    return { ...b, cx: b.x + b.width / 2, cy: b.y + b.height / 2 };
  };
  let b = await tile("click");
  await m.click(b.cx, b.cy);
  b = await tile("dblclick");
  await m.dblclick(b.cx, b.cy);
  b = await tile("rightclick");
  await m.click(b.cx, b.cy, { button: "right" });
  const counts = await page.evaluate(() =>
    ["click", "dblclick", "rightclick"].map(
      (t) => document.querySelector(`#t-${t} output`)?.textContent,
    ),
  );
  expect(counts).toEqual(["1 / 0 / 0", "1 / 0 / 0", "1 / 0 / 0"]);
});
