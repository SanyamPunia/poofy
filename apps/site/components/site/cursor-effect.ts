"use client";

import { useSyncExternalStore } from "react";
import { EFFECTS, type EffectName } from "@/lib/effects";

const KEY = "poofy-site:cursor";
const FALLBACK: EffectName = "confetti";
const listeners = new Set<() => void>();
// Holds the choice when the browser blocks storage, where every access throws.
let memory: string | null = null;

function read(): EffectName {
  let saved = memory;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}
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
  try {
    localStorage.setItem(KEY, name);
  } catch {
    // Blocked storage. The choice still applies until the page closes.
    memory = name;
  }
  for (const listener of listeners) listener();
}

/**
 * The effect a click anywhere on the site plays. The visitor picks it, and the
 * choice is kept in localStorage. The server renders the fallback.
 */
export function useCursorEffect(): EffectName {
  return useSyncExternalStore(subscribe, read, () => FALLBACK);
}
