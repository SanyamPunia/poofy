import type { Page } from "@playwright/test";

export interface Record {
  create: number;
  update: number;
  end: number;
  triggers: string[];
  pointerTypes: string[];
}

export interface State {
  bindings: number;
  nextId: number;
  live: number;
  total: number;
  dpr: number;
  canvas: {
    width: number;
    height: number;
    cssWidth: number;
    connected: boolean;
    popoverOpen: boolean;
  } | null;
}

type Harness = {
  bind(name: string, config: object): number;
  record(id: number): Record;
  stop(id: number, immediate?: boolean): void;
  state(): State;
  painted(x: number, y: number, r: number): number;
  pixel(x: number, y: number): number[];
};

declare global {
  interface Window {
    harness: Harness;
  }
}

export async function open(page: Page): Promise<void> {
  await page.goto("/e2e.html");
  await page.waitForFunction(() => "harness" in window);
}

export const bind = (page: Page, name: string, config: object) =>
  page.evaluate(([n, c]) => window.harness.bind(n as string, c as object), [
    name,
    config,
  ] as const);

export const record = (page: Page, id: number) =>
  page.evaluate((i) => window.harness.record(i), id);

export const state = (page: Page) => page.evaluate(() => window.harness.state());

export const stop = (page: Page, id: number, immediate = false) =>
  page.evaluate(([i, im]) => window.harness.stop(i as number, im as boolean), [
    id,
    immediate,
  ] as const);

export const painted = (page: Page, x: number, y: number, r = 50) =>
  page.evaluate(
    ([a, b, c]) => window.harness.painted(a as number, b as number, c as number),
    [x, y, r] as const,
  );

export const pixel = (page: Page, x: number, y: number) =>
  page.evaluate(([a, b]) => window.harness.pixel(a as number, b as number), [
    x,
    y,
  ] as const);

export async function center(
  page: Page,
  selector: string,
): Promise<{ x: number; y: number }> {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`${selector} has no box`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** What the screen shows at a CSS px point, read from a real screenshot. */
export async function screenPixel(page: Page, x: number, y: number): Promise<number[]> {
  const png = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d");
    if (!g) return [];
    g.drawImage(img, 0, 0);
    return Array.from(g.getImageData(0, 0, 1, 1).data);
  }, png.toString("base64"));
}

/** Waits until every effect has finished. */
export const settled = (page: Page) =>
  page.waitForFunction(() => window.harness.state().live === 0, null, { timeout: 5000 });
