"use client";

import { ArrowRightIcon, CursorClickIcon } from "@phosphor-icons/react";
import { usePoofy } from "@poofy/react";
import Link from "next/link";
import { Mark } from "@/components/site/marks";
import { type EffectName, getEffect } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";

/** One effect: a name, a line about it, and a pad that plays it for real. */
export function EffectCard({ name }: { name: EffectName }) {
  // Looked up here, not passed in: an effect holds functions, which cannot
  // cross from a server component.
  const entry = getEffect(name);
  const ref = usePoofy<object, HTMLDivElement>(entry.effect, { on: entry.trigger });
  const hue = HUE[entry.hue];
  return (
    <article className="flex flex-col gap-4 rounded-[2rem] bg-surface p-3">
      <div
        ref={ref}
        data-fx-pad=""
        className={cn(
          "paper group relative flex h-56 cursor-pointer select-none flex-col items-center justify-center gap-3 overflow-hidden rounded-[1.5rem] bg-raised",
          hue.text,
        )}
      >
        <Mark
          name={entry.name}
          className="size-20 transition-transform duration-200 group-hover:scale-110"
        />
        <span className="inline-flex items-center gap-1.5 font-display text-small font-medium text-ink-muted">
          <CursorClickIcon weight="fill" className="size-4" aria-hidden="true" />
          {entry.hint}
        </span>
      </div>
      <div className="flex flex-col gap-1.5 px-3 pb-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-title font-semibold text-ink">{entry.name}</h3>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 font-mono text-tiny text-ink",
              hue.soft,
            )}
          >
            on: {entry.trigger}
          </span>
        </div>
        <p className="text-small text-ink-secondary">{entry.blurb}</p>
        <Link
          href={`/playground?effect=${entry.name}&on=${entry.trigger}`}
          data-cuelume-navigate="select"
          className="focus-ring -mx-1 mt-1 inline-flex w-fit items-center gap-1 rounded-full px-1 font-display text-small font-medium text-ink transition-all duration-200 hover:gap-2 active:scale-[0.98]"
        >
          Tune it
          <ArrowRightIcon weight="bold" className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
