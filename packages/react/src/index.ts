import { type Config, type Effect, poofy, type Trigger } from "poofy";
import { useEffect, useRef, useState } from "react";

export type UsePoofyConfig<O> = Omit<Config<O>, "target"> & {
  /**
   * Leave it out to bind the element the returned ref is attached to. Pass
   * `window`, a selector or an element to bind that instead.
   */
  target?: Element | string | Window;
};

/**
 * Plays `effect` on the triggers in `config.on`. Attach the returned ref to the
 * element to bind, or pass `config.target`.
 *
 * The hook rebinds only when `effect`, `on` or the target changes. Keep the
 * effect at module scope: a new effect object each render rebinds each render.
 * Every other field is read when an event happens, so inline objects and
 * functions are fine.
 */
export function usePoofy<O, T extends Element = HTMLElement>(
  effect: Effect<O>,
  config: UsePoofyConfig<O>,
): (node: T | null) => void {
  const [node, setNode] = useState<T | null>(null);
  const latest = useRef(config);
  useEffect(() => {
    latest.current = config;
  });

  const on = typeof config.on === "string" ? config.on : config.on.join(" ");
  const target = config.target ?? node;

  useEffect(() => {
    if (!target) return;
    const read = () => latest.current;
    // Getters, so the core reads the latest render's values on each event.
    // The cast is needed because a getter cannot be an absent optional key.
    const live = {
      on: on.split(" ") as Trigger[],
      target,
      get options() {
        return read().options;
      },
      get pointerTypes() {
        return read().pointerTypes;
      },
      get skip() {
        return read().skip;
      },
      get limit() {
        return read().limit;
      },
      filter: (event: Event) => read().filter?.(event) ?? true,
    } as Config<O>;
    const stop = poofy(effect, live);
    return () => stop();
  }, [effect, on, target]);

  return setNode;
}
