import { listen } from "../listeners";
import { createPath, IDLE, onInterrupt } from "./gesture";
import { pointerTypeOf } from "./pointer-type";
import type { GestureHandle, TriggerDef } from "./types";

interface Live {
  handle: GestureHandle;
  path: ReturnType<typeof createPath>;
  scope: Element;
  timer: ReturnType<typeof setTimeout> | undefined;
  offInterrupt: () => void;
  offStray: (() => void) | undefined;
}

/**
 * A gesture while the pointer is over the target. One gesture per pointer.
 * With `idle`, it ends after that many ms with no move. Without it, it ends
 * only when the pointer leaves or the gesture is cut short.
 */
export function overTarget(trigger: "move" | "follow", idle?: number): TriggerDef {
  return {
    kind: "gesture",
    setup({ target, accepts, begin }) {
      const live = new Map<number, Live>();

      const finish = (id: number) => {
        const g = live.get(id);
        if (!g) return;
        live.delete(id);
        clearTimeout(g.timer);
        g.offInterrupt();
        g.offStray?.();
        g.handle.end(g.path.last());
      };

      const offMove = listen(target.node, "pointermove", (event) => {
        const e = event as PointerEvent;
        const scope = target.scopeOf(e.target);
        const current = live.get(e.pointerId);
        if (current && current.scope !== scope) finish(e.pointerId);
        if (!scope) return;

        let g = live.get(e.pointerId);
        if (!g) {
          const pointerType = pointerTypeOf(e);
          // A finger has no hover, so nothing can follow it between touches.
          if (!idle && pointerType === "touch") return;
          if (!accepts(e, pointerType)) return;
          const origin = e.target;
          let handle: GestureHandle | null = null;
          const path = createPath({ trigger, pointerType }, (point) => {
            if (handle) handle.update(point);
            else handle = begin(point, scope, origin);
          });
          path.push(e);
          if (!handle) return;
          const id = e.pointerId;
          g = {
            handle,
            path,
            scope,
            timer: idle ? setTimeout(() => finish(id), idle) : undefined,
            offInterrupt: onInterrupt(id, () => finish(id)),
            // With no idle timer, a missed pointerleave would keep the gesture
            // forever: the target removed or hidden under the pointer sends
            // none. While it lives, a move in the target's root that is not
            // over the target ends it. The root, not the document, so a
            // target inside a shadow root still sees its own moves.
            offStray: idle
              ? undefined
              : listen(scope.getRootNode(), "pointermove", (stray) => {
                  const m = stray as PointerEvent;
                  if (m.pointerId === id && !m.composedPath().includes(scope)) finish(id);
                }),
          };
          live.set(id, g);
          return;
        }
        g.path.push(e);
        if (!idle) return;
        clearTimeout(g.timer);
        const id = e.pointerId;
        g.timer = setTimeout(() => finish(id), idle);
      });

      const offLeave = target.boundary("leave", (e) => finish(e.pointerId));

      return () => {
        offMove();
        offLeave();
        for (const id of [...live.keys()]) finish(id);
      };
    },
  };
}

/** A stream while the pointer moves over the target. It ends when the pointer rests. */
export const move = overTarget("move", IDLE);
