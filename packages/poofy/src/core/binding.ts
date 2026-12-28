import { createColorResolver } from "./colors";
import { warn } from "./dev";
import { getRandom } from "./random";
import { getRuntime, prepare, removeOwner, settle, spawn } from "./scheduler";
import { DEFAULT_SKIPS, shouldSkip } from "./skips";
import { resolveTarget } from "./target";
import { GESTURE_TRIGGERS, TRIGGERS } from "./triggers";
import type { GestureHandle, TriggerContext } from "./triggers/types";
import type { Config, Effect, Env, Instance, Stop, Trigger, TriggerPoint } from "./types";

const noop: Stop = () => {};

/**
 * Plays `effect` at the pointer on each trigger in `config.on`. Returns a
 * function that removes the binding.
 *
 * `on` and `target` are read once. `options`, `filter`, `skip`,
 * `pointerTypes` and `limit` are read on each event, so changing them on the
 * same config object applies without a rebind.
 */
export function poofy<O>(effect: Effect<O>, config: Config<O>): Stop {
  if (typeof window === "undefined") return noop;

  const rt = getRuntime();
  const id = rt.nextId++;
  const triggers: readonly Trigger[] =
    typeof config.on === "string" ? [config.on] : config.on;
  const target = resolveTarget(config.target);
  const live = new Map<GestureHandle, TriggerPoint>();
  // The element the last accepted event came from. Colors resolve there, so
  // `currentColor` is the text color where the event happened, not the
  // binding's. A gesture's first event is the accepted one, so a drag keeps
  // the color of the element it started on.
  let origin: Element | null = null;

  const play = (point: TriggerPoint, scope: Element): Instance => {
    prepare(rt);
    // Read at play time, so a caller that updates `config.options` sees the change.
    // An undefined value keeps the default, so `{ count: props.count }` cannot
    // clear it and turn the effect's cost into NaN.
    const merged: Record<string, unknown> = { ...(effect.defaults as object) };
    for (const [key, value] of Object.entries(config.options ?? {})) {
      if (value !== undefined) merged[key] = value;
    }
    const options = merged as O;
    const env: Env = {
      random: getRandom(),
      color: createColorResolver(origin && scope.contains(origin) ? origin : scope),
      dpr: rt.stage.dpr,
    };
    const instance = effect.create(point, options, env);
    spawn(
      rt,
      {
        instance,
        owner: id,
        cost: typeof effect.cost === "function" ? effect.cost(options) : effect.cost,
        scrolls: effect.kind === "burst",
        scrollX: window.scrollX,
        scrollY: window.scrollY,
      },
      config.limit,
    );
    return instance;
  };

  const context: TriggerContext = {
    target,
    accepts(event, pointerType, options) {
      if (config.pointerTypes && !config.pointerTypes.includes(pointerType)) return false;
      // Read per event, like `options` and `filter`, so a caller can change them live.
      const rules = { ...DEFAULT_SKIPS, ...config.skip };
      if (shouldSkip(event, rules, options?.allowCtrl)) return false;
      if (config.filter && !config.filter(event)) return false;
      origin = event.target instanceof Element ? event.target : null;
      return true;
    },
    emit(point, scope) {
      const instance = play(point, scope);
      // A stream on a point trigger gets one point, then ends.
      if (effect.kind === "stream") instance.end?.(point);
    },
    begin(point, scope) {
      if (effect.kind === "burst") {
        // A burst on a gesture trigger plays at every point.
        play(point, scope);
        const handle: GestureHandle = {
          update: (p) => {
            live.set(handle, p);
            play(p, scope);
          },
          end: () => {
            live.delete(handle);
          },
        };
        live.set(handle, point);
        return handle;
      }
      const instance = play(point, scope);
      const handle: GestureHandle = {
        update: (p) => {
          if (!live.has(handle)) return;
          live.set(handle, p);
          instance.update?.(p);
        },
        end: (p) => {
          if (!live.delete(handle)) return;
          instance.end?.(p);
        },
      };
      live.set(handle, point);
      return handle;
    },
  };

  const detach: (() => void)[] = [];
  for (const name of triggers) {
    const def = TRIGGERS[name];
    if (!def) {
      warn(`unknown trigger "${name}" is ignored.`);
      continue;
    }
    const gesture = GESTURE_TRIGGERS.has(name);
    if (gesture !== (effect.kind === "stream")) {
      warn(
        `"${effect.name}" is a ${effect.kind} effect on the "${name}" trigger. ` +
          `It works, but ${gesture ? "a burst plays at every point" : "the stream gets one point only"}.`,
      );
    }
    detach.push(def.setup(context));
  }
  rt.bindings++;

  let stopped = false;
  return (options) => {
    if (stopped) return;
    stopped = true;
    for (const off of detach) off();
    for (const [handle, last] of [...live]) handle.end(last);
    rt.bindings--;
    if (options?.immediate) removeOwner(rt, id);
    settle(rt);
  };
}
