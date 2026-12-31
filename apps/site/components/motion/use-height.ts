"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * Tracks an element's height, so a frame around it can tween to it with
 * `animate={{ height }}`. The frame tweens a real height, never `layout`,
 * because a layout animation scales the text inside it.
 */
export function useHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState<number | "auto">("auto");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, height] as const;
}
