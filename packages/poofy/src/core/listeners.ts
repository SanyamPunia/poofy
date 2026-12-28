type Handler = (event: Event) => void;

interface Slot {
  handlers: Set<Handler>;
  native: Handler;
}

const registry = new WeakMap<EventTarget, Map<string, Slot>>();

/**
 * Adds one passive native listener per target, type and phase, shared by every
 * handler on it. Returns a function that removes this handler.
 */
export function listen(
  target: EventTarget,
  type: string,
  handler: Handler,
  capture = false,
): () => void {
  let slots = registry.get(target);
  if (!slots) {
    slots = new Map();
    registry.set(target, slots);
  }
  const key = `${type}:${capture ? 1 : 0}`;
  let slot = slots.get(key);
  if (!slot) {
    const handlers = new Set<Handler>();
    const native: Handler = (event) => {
      for (const h of handlers) h(event);
    };
    slot = { handlers, native };
    slots.set(key, slot);
    target.addEventListener(type, native, { capture, passive: true });
  }
  // A wrapper per call, so the same function added twice is removed once.
  const own: Handler = (event) => handler(event);
  slot.handlers.add(own);
  const current = slot;
  const map = slots;
  return () => {
    current.handlers.delete(own);
    if (current.handlers.size === 0) {
      target.removeEventListener(type, current.native, { capture });
      map.delete(key);
    }
  };
}
