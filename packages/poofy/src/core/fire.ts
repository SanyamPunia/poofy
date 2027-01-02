import { warn } from "./dev";
import { forcedColors, prefersReducedMotion } from "./media";
import { play } from "./play";
import { getRuntime, removeOwner, settle } from "./scheduler";
import type { Cancel, Effect, FireAt, FireConfig, TriggerPoint } from "./types";

const noop: Cancel = () => {};

/**
 * Plays `effect` once at `at`, from code and not from a pointer event: after a
 * save, a copy or a payment. An element plays from its center, and its color
 * resolves `currentColor` and `var(--x)` options. A stream gets one point and
 * ends. Followers need a pointer, so they are ignored.
 *
 * Returns a function that removes the effect at once. Leave it unused to let
 * the effect finish.
 */
export function fire<O>(
  effect: Effect<O>,
  at: FireAt,
  config: FireConfig<O> = {},
): Cancel {
  if (typeof window === "undefined") return noop;
  if (effect.kind === "follower") {
    warn(`follower "${effect.name}" is ignored by fire(): a follower needs a pointer.`);
    return noop;
  }
  const { reducedMotion = true, forcedColors: forced = true } = config.skip ?? {};
  if ((reducedMotion && prefersReducedMotion()) || (forced && forcedColors()))
    return noop;
  // A script in <head> can call this before the body exists, and the stage
  // mounts its canvas on the body.
  if (!document.body) {
    warn(`fire() ran before <body> exists, so "${effect.name}" is ignored.`);
    return noop;
  }

  let x: number;
  let y: number;
  let scope: Element;
  if (at instanceof Element) {
    // A detached or unrendered element (display: none, a closed dialog) has
    // an empty box at 0,0, so the effect would play in the corner of the page.
    if (!at.isConnected || at.getClientRects().length === 0) {
      warn(`fire() got an element that is not rendered, so "${effect.name}" is ignored.`);
      return noop;
    }
    const box = at.getBoundingClientRect();
    x = box.left + box.width / 2;
    y = box.top + box.height / 2;
    scope = at;
  } else {
    ({ x, y } = at);
    scope = document.documentElement;
  }

  const rt = getRuntime();
  const id = rt.nextId++;
  // No effect reads `pointerType` today. "mouse" is the neutral default.
  const point: TriggerPoint = { x, y, trigger: "fire", pointerType: "mouse" };
  // A throwing effect must not break the caller's success path, and the
  // canvas that play() already mounted has no entry to remove it later.
  try {
    const instance = play(rt, effect, point, config.options, scope, id);
    if (effect.kind !== "burst") instance.end?.(point);
  } catch (error) {
    warn(`"${effect.name}" threw in fire() and is ignored: ${String(error)}`);
    removeOwner(rt, id);
    settle(rt);
    return noop;
  }

  let cancelled = false;
  return () => {
    if (cancelled) return;
    cancelled = true;
    removeOwner(rt, id);
    settle(rt);
  };
}
