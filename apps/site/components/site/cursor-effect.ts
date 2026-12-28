"use client";

import { useSyncExternalStore } from "react";
import { EFFECTS, type EffectName } from "@/lib/effects";

const KEY = "poofy-site:cursor";
const FALLBACK: EffectName = "confetti";
const listeners = new Set<() => void>();

function read(): EffectName {
  const saved = localStorage.getItem(KEY);
  return EFFECTS.some((e) => e.name === saved) ? (saved as EffectName) : FALLBACK;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab can change the choice too.
  const onStorage = (event: StorageEvent) => event.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function setCursorEffect(name: EffectName): void {
  localStorage.setItem(KEY, name);
  for (const listener of listeners) listener();
}

/**
 * The effect a click anywhere on the site plays. The visitor picks it, and the
 * choice is kept in localStorage. The server renders the fallback.
 */
export function useCursorEffect(): EffectName {
  return useSyncExternalStore(subscribe, read, () => FALLBACK);
}
