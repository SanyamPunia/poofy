"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";
import { usePoofy } from "@poofy/react";
import Link from "next/link";
import { Mark } from "@/components/site/marks";
import { type CategoryItem, resolveItem } from "@/lib/categories";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";

/** One effect in the gallery: a live pad, its name and its trigger. */
export function EffectTile({ item }: { item: CategoryItem }) {
  const entry = resolveItem(item);
  const ref = usePoofy<object, HTMLDivElement>(entry.effect, { on: entry.trigger });
  const hue = HUE[entry.hue];
  return (
    <article className="group relative flex h-full flex-col gap-2 rounded-3xl bg-surface p-2 ring-1 ring-stroke">
      <div
        ref={ref}
        data-fx-pad=""
        className={cn(
          "paper relative flex aspect-[1/0.82] cursor-pointer select-none items-center justify-center overflow-hidden rounded-2xl bg-raised shadow-tile [&_*]:pointer-events-none",
          hue.text,
        )}
      >
        <Mark
          name={item.name}
          className="size-14 transition-transform duration-200 group-hover:scale-110 sm:size-16"
        />
      </div>
      <div className="flex flex-col gap-1 px-2 pb-1.5">
        {/* The chip sits under the name until four tiles share a row, so
            long names never make one tile taller than the rest. */}
        <div className="flex flex-col items-start gap-1 lg:flex-row lg:items-center lg:justify-between lg:gap-2">
          <h3 className="font-display text-body font-semibold text-ink">{item.name}</h3>
          <span
            className={cn(
              "whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-tiny text-ink",
              hue.soft,
            )}
          >
            on: {entry.trigger}
          </span>
        </div>
        {/* Always under the name, never over the pad, which is where the
            reader tries the effect. Two lines on every tile, so rows line up. */}
        <p className="line-clamp-2 min-h-[2lh] text-tiny text-ink-secondary">
          {entry.blurb}
        </p>
        <Link
          href={entry.href}
          data-cuelume-navigate="select"
          className="focus-ring -mx-1 inline-flex w-fit items-center gap-1 rounded-full px-1 py-0.5 font-display text-small font-medium text-ink transition-all duration-200 hover:gap-2 active:scale-[0.98]"
        >
          {entry.link}
          <ArrowRightIcon weight="bold" className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
