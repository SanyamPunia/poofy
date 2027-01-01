import { defineEffect } from "../../src/core/define";
import type { Effect, TriggerPoint } from "../../src/core/types";

export interface Call {
  type: "create" | "update" | "end";
  point: TriggerPoint;
}

/** Effects that log what the core sends them. Test fixture only. */
export function recorder(kind: Effect<object>["kind"]): {
  effect: Effect<object>;
  log: Call[];
} {
  const log: Call[] = [];
  const effect = defineEffect<object>({
    name: `record-${kind}`,
    kind,
    defaults: {},
    cost: 1,
    create(point) {
      log.push({ type: "create", point });
      let done = kind === "burst";
      return {
        update(p) {
          log.push({ type: "update", point: p });
        },
        end(p) {
          log.push({ type: "end", point: p });
          done = true;
        },
        step: () => !done,
        draw() {},
        bounds: () => ({ x: 0, y: 0, width: 0, height: 0 }),
      };
    },
  });
  return { effect, log };
}

export const types = (log: readonly Call[]) => log.map((c) => c.type);
