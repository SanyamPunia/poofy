import { getClock } from "./clock";
import { warn } from "./dev";
import {
  allocate,
  createStageState,
  destroy,
  ensureCanvas,
  raise,
  release,
  type StageState,
} from "./stage";
import type { Instance, Rect } from "./types";

export const DEFAULT_BUDGET = 2000;
/** A background tab can return after seconds. Longer steps make effects jump. */
export const MAX_DT = 50;

export interface Entry {
  instance: Instance;
  owner: number;
  cost: number;
  /** Bursts move with the document. Streams follow the pointer in the viewport. */
  scrolls: boolean;
  scrollX: number;
  scrollY: number;
}

export interface Runtime {
  stage: StageState;
  entries: Entry[];
  total: number;
  budget: number;
  bindings: number;
  nextId: number;
  frame: number | null;
  last: number;
}

const KEY = Symbol.for("poofy.runtime");

/** Shared on a global key, so two copies of the library draw on one canvas with one loop. */
export function getRuntime(): Runtime {
  const store = globalThis as { [KEY]?: Runtime };
  store[KEY] ??= {
    stage: createStageState(),
    entries: [],
    total: 0,
    budget: DEFAULT_BUDGET,
    bindings: 0,
    nextId: 1,
    frame: null,
    last: 0,
  };
  return store[KEY];
}

/**
 * Makes the canvas ready, so an effect's `create` sees the right DPR. The
 * top-layer check waits for the next frame: it queries the whole document, and
 * a gesture can play many times per event.
 */
export function prepare(rt: Runtime): void {
  ensureCanvas(rt.stage);
  allocate(rt.stage);
  rt.stage.stale = true;
}

function dropAt(rt: Runtime, index: number): void {
  const [dropped] = rt.entries.splice(index, 1);
  if (dropped) rt.total -= dropped.cost;
}

export function spawn(rt: Runtime, entry: Entry, limit = Number.POSITIVE_INFINITY): void {
  let own = 0;
  for (const e of rt.entries) if (e.owner === entry.owner) own += e.cost;
  while (own > 0 && own + entry.cost > limit) {
    const index = rt.entries.findIndex((e) => e.owner === entry.owner);
    own -= rt.entries[index]?.cost ?? own;
    dropAt(rt, index);
  }
  // Oldest first, from the same binding before any other, so a busy trail
  // cannot remove another binding's effects.
  while (rt.entries.length > 0 && rt.total + entry.cost > rt.budget) {
    let index = rt.entries.findIndex((e) => e.owner === entry.owner);
    if (index === -1) index = 0;
    dropAt(rt, index);
  }
  rt.entries.push(entry);
  rt.total += entry.cost;
  start(rt);
}

export function removeOwner(rt: Runtime, owner: number): void {
  rt.entries = rt.entries.filter((e) => {
    if (e.owner !== owner) return true;
    rt.total -= e.cost;
    return false;
  });
}

function start(rt: Runtime): void {
  if (rt.frame !== null) return;
  const clock = getClock();
  rt.last = clock.now();
  rt.frame = clock.request((time) => tick(rt, time));
}

/** Ends the loop and frees the canvas. Removes it when no binding is left. */
export function settle(rt: Runtime): void {
  if (rt.entries.length > 0) return;
  if (rt.frame !== null) {
    getClock().cancel(rt.frame);
    rt.frame = null;
  }
  if (rt.bindings === 0) destroy(rt.stage);
  else release(rt.stage);
}

function union(a: Rect | null, b: Rect): Rect {
  if (!a) return { ...b };
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    width: Math.max(a.x + a.width, b.x + b.width) - x,
    height: Math.max(a.y + a.height, b.y + b.height) - y,
  };
}

function tick(rt: Runtime, time: number): void {
  rt.frame = null;
  const dt = Math.min(Math.max(time - rt.last, 0), MAX_DT);
  rt.last = time;

  // One effect that throws must not stop the loop for every other one, so a
  // failing entry is dropped and the frame goes on.
  const drop = (e: Entry, error: unknown) => {
    rt.total -= e.cost;
    warn(`an effect threw and was removed: ${String(error)}`);
  };
  rt.entries = rt.entries.filter((e) => {
    try {
      if (e.instance.step(dt)) return true;
    } catch (error) {
      drop(e, error);
      return false;
    }
    rt.total -= e.cost;
    return false;
  });

  if (rt.entries.length === 0) {
    settle(rt);
    return;
  }

  const s = rt.stage;
  // Before drawing, so the frame that shows a new effect is above any dialog.
  if (s.stale) {
    s.stale = false;
    raise(s);
  }
  const g = s.g;
  if (g && s.allocated) {
    const { dpr } = s;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (s.dirty) {
      // Antialiased edges can spill a pixel past a bound.
      g.clearRect(s.dirty.x - 2, s.dirty.y - 2, s.dirty.width + 4, s.dirty.height + 4);
    }
    let dirty: Rect | null = null;
    const failed = new Set<Entry>();
    for (const e of rt.entries) {
      const ox = e.scrolls ? e.scrollX - window.scrollX : 0;
      const oy = e.scrolls ? e.scrollY - window.scrollY : 0;
      let b: Rect;
      g.save();
      try {
        g.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr);
        e.instance.draw(g);
        b = e.instance.bounds();
        // One NaN in a box turns the whole clear into a no-op for every
        // effect, so a box that is not finite clears the whole view.
        if (!Number.isFinite(b.x + b.y + b.width + b.height)) {
          b = { x: -ox, y: -oy, width: window.innerWidth, height: window.innerHeight };
        }
      } catch (error) {
        failed.add(e);
        drop(e, error);
        // Whatever it painted before the throw is unknown, so clear the whole view next frame.
        b = { x: -ox, y: -oy, width: window.innerWidth, height: window.innerHeight };
      } finally {
        g.restore();
      }
      // An empty box (a stream with nothing to draw yet) adds nothing to the clear.
      if (b.width <= 0 && b.height <= 0) continue;
      dirty = union(dirty, {
        x: b.x + ox,
        y: b.y + oy,
        width: b.width,
        height: b.height,
      });
    }
    s.dirty = dirty;
    if (failed.size > 0) rt.entries = rt.entries.filter((e) => !failed.has(e));
  }

  rt.frame = getClock().request((next) => tick(rt, next));
}
