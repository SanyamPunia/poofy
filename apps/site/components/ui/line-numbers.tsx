"use client";

import { ListNumbersIcon } from "@phosphor-icons/react";
import { play } from "cuelume";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { Tooltip } from "./tooltip";

const KEY = "poofy-site:line-numbers";
const listeners = new Set<() => void>();

// One choice for every code block on the site, kept in localStorage.
function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    // Storage access throws when the browser blocks it. Numbers stay off.
    return false;
  }
}

function write(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Whether code blocks show line numbers. Off on the server. */
export function useLineNumbers(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}

/** Shows and hides the line numbers of every code block. */
export function LineNumbersToggle() {
  const on = useLineNumbers();
  const label = on ? "Hide line numbers" : "Show line numbers";
  return (
    <Tooltip label={label} side="top-end">
      <button
        type="button"
        aria-label={label}
        aria-pressed={on}
        onClick={() => {
          write(!on);
          play("select");
        }}
        className={cn(
          "focus-ring relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all duration-200 hover:bg-surface-hover hover:text-ink active:scale-[0.98]",
          on ? "text-ink" : "text-ink-secondary",
        )}
      >
        <ListNumbersIcon weight="bold" className="size-4" aria-hidden="true" />
      </button>
    </Tooltip>
  );
}
