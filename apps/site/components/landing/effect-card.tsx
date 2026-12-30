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
  return (
    <article className="flex h-full flex-col gap-3 rounded-3xl bg-surface p-2 sm:gap-4 sm:rounded-[2rem] sm:p-3">
      <div
        ref={ref}
        data-fx-pad=""
        className={cn(
          "paper group relative flex h-36 cursor-pointer select-none flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl bg-raised sm:h-56 sm:gap-3 sm:rounded-[1.5rem] [&_*]:pointer-events-none",
          hue.text,
        )}
      >
        <Mark
          name={entry.name}
          className="size-14 transition-transform duration-200 group-hover:scale-110 sm:size-20"
        />
        <span className="inline-flex items-center gap-1.5 text-center font-display text-tiny font-medium text-ink-muted sm:text-small">
          <CursorClickIcon
            weight="fill"
            className="size-4 max-[23rem]:hidden"
            aria-hidden="true"
          />
          {entry.hint}
        </span>
        {/* Staggered, so cards that enter view together take turns. */}
        <GhostCursor trigger={entry.trigger} delay={(index % 3) * 450} />
      </div>
      <div className="flex flex-col gap-1.5 px-1.5 pb-1.5 sm:px-3 sm:pb-3">
        {/* The chip wraps under the name when the card is too narrow for both. */}
        <div className="flex flex-col items-start gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-3 sm:gap-y-1.5">
          <h3 className="font-display text-lead font-semibold sm:text-title text-ink">
            {entry.name}
          </h3>
          <span
            className={cn(
              "whitespace-nowrap rounded-full px-2 sm:px-2.5 py-0.5 font-mono text-tiny text-ink",
              hue.soft,
            )}
          >
            on: {entry.trigger}
          </span>
        </div>
        {/* Two cards share a phone row, too narrow for the line. */}
        <p className="text-small text-ink-secondary max-sm:hidden">{entry.blurb}</p>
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
