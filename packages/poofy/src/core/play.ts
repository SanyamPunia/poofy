import { createColorResolver } from "./colors";
import { getRandom } from "./random";
import { prepare, type Runtime, spawn } from "./scheduler";
import type { Effect, Env, Instance, TriggerPoint } from "./types";

/**
 * Creates one instance of `effect` at `point` and adds it to the stage.
 * `poofy()` and `fire()` both play through here, so the two cannot differ in
 * how they merge options, resolve colors or count cost.
 */
export function play<O>(
  rt: Runtime,
  effect: Effect<O>,
  point: TriggerPoint,
  options: Partial<O> | undefined,
  colorScope: Element,
  owner: number,
  limit?: number,
): Instance {
  prepare(rt);
  // An undefined value keeps the default, so `{ count: props.count }` cannot
  // clear it and turn the effect's cost into NaN.
  const merged: Record<string, unknown> = { ...(effect.defaults as object) };
  for (const [key, value] of Object.entries(options ?? {})) {
    if (value !== undefined) merged[key] = value;
  }
  const full = merged as O;
  const env: Env = {
    random: getRandom(),
    color: createColorResolver(colorScope),
    dpr: rt.stage.dpr,
  };
  const instance = effect.create(point, full, env);
  spawn(
    rt,
    {
      instance,
      owner,
      cost: typeof effect.cost === "function" ? effect.cost(full) : effect.cost,
      scrolls: effect.kind === "burst",
      held: effect.kind === "follower",
      scrollX: window.scrollX,
      scrollY: window.scrollY,
    },
    limit,
  );
  return instance;
}
