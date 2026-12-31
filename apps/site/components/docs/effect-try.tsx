"use client";

import { usePoofy } from "@poofy/react";
import { Mark } from "@/components/site/marks";
import { type EffectName, getEffect } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cueOf } from "@/lib/triggers";
import { cn } from "@/lib/utils";

/** A small pad beside an effect's docs that plays it on its default trigger. */
export function EffectTry({ name }: { name: EffectName }) {
  // Looked up here, not passed in: an effect holds functions, which cannot
  // cross from a server component.
  const entry = getEffect(name);
  const ref = usePoofy<object, HTMLDivElement>(entry.effect, { on: entry.trigger });
  return (
    <div
      ref={ref}
      data-fx-pad=""
      className={cn(
        "paper group flex cursor-pointer select-none flex-col items-center justify-center gap-1.5 rounded-2xl bg-raised ring-1 ring-stroke transition-all duration-200 hover:ring-stroke-strong max-sm:min-h-28 [&_*]:pointer-events-none",
        HUE[entry.hue].text,
      )}
    >
      <Mark
        name={entry.name}
        className="size-10 transition-transform duration-200 group-hover:scale-110"
      />
      <span className="font-display text-tiny font-medium text-ink-muted">
        {cueOf(entry.trigger)}
      </span>
    </div>
  );
}
