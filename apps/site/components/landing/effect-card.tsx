"use client";

import { ArrowRightIcon, CursorClickIcon } from "@phosphor-icons/react";
import { usePoofy } from "@poofy/react";
import Link from "next/link";
import { Mark } from "@/components/site/marks";
import { type EffectName, getEffect } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";
import { GhostCursor } from "./ghost-cursor";

/** One effect: a name, a line about it, and a pad that plays it for real. */
export function EffectCard({ name, index }: { name: EffectName; index: number }) {
  // Looked up here, not passed in: an effect holds functions, which cannot
  // cross from a server component.
  const entry = getEffect(name);
  const ref = usePoofy<object, HTMLDivElement>(entry.effect, { on: entry.trigger });
  const hue = HUE[entry.hue];
  // Decorative children must not become the origin of a currentColor effect.
  // Phones get one card per row, the pad beside the text, so the line about
  // the effect still fits. From sm, two or three cards share a row and the
  // pad sits on top.
  return (
    <article className="flex h-full items-center gap-3 rounded-3xl min-[22.5rem]:gap-4 bg-surface p-2 ring-1 ring-stroke sm:flex-col sm:items-stretch sm:rounded-[2rem] sm:p-3">
      <div
        ref={ref}
        data-fx-pad=""
        className={cn(
          "paper group relative flex size-32 shrink-0 min-[22.5rem]:size-36 cursor-pointer select-none flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl bg-raised shadow-tile sm:h-56 sm:w-auto sm:gap-3 sm:rounded-[1.5rem] [&_*]:pointer-events-none",
          hue.text,
        )}
      >
        <Mark
          name={entry.name}
          className="size-12 transition-transform duration-200 group-hover:scale-110 sm:size-20"
        />
        <span className="inline-flex items-center gap-1.5 font-display text-tiny font-medium text-ink-muted sm:text-small">
          <CursorClickIcon weight="fill" className="size-4" aria-hidden="true" />
          {entry.hint}
        </span>
        {/* Staggered, so cards that enter view together take turns. */}
        <GhostCursor trigger={entry.trigger} delay={(index % 3) * 450} />
      </div>
      <div className="flex min-w-0 flex-col gap-1.5 py-1 pr-2 sm:px-3 sm:pt-0 sm:pb-3">
        {/* The chip wraps under the name when the card is too narrow for both. */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <h3 className="font-display text-title font-semibold text-ink">{entry.name}</h3>
          <span
            className={cn(
              "whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-tiny text-ink",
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
          className="focus-ring -mx-1 -my-1 mt-0 inline-flex w-fit items-center gap-1 rounded-full px-1 py-1 font-display text-small font-medium text-ink transition-all duration-200 hover:gap-2 active:scale-[0.98]"
        >
          Tune it
          <ArrowRightIcon weight="bold" className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
