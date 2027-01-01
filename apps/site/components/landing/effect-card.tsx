"use client";

import { ArrowRightIcon, CursorClickIcon } from "@phosphor-icons/react";
import { usePoofy } from "@poofy/react";
import Link from "next/link";
import { Mark } from "@/components/site/marks";
import { type CategoryItem, resolveItem } from "@/lib/categories";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";

/** One effect or follower: a name, a line about it, and a pad that plays it for real. */
export function EffectCard({ item }: { item: CategoryItem }) {
  // Looked up here, not passed in: an effect holds functions, which cannot
  // cross from a server component.
  const entry = resolveItem(item);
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
        <span
          className={cn(
            "absolute top-3 left-3 whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-tiny text-ink max-sm:hidden",
            hue.soft,
          )}
        >
          on: {entry.trigger}
        </span>
        <Mark
          name={item.name}
          className="size-12 transition-transform duration-200 group-hover:scale-110 sm:size-20"
        />
        <span className="inline-flex items-center gap-1.5 font-display text-tiny font-medium text-ink-muted sm:text-small">
          <CursorClickIcon weight="fill" className="size-4" aria-hidden="true" />
          {entry.hint}
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5 py-1 pr-2 sm:px-3 sm:pt-0 sm:pb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-title font-semibold text-ink">{item.name}</h3>
          {/* On phones the pad is too small for the chip, so it sits by the name. */}
          <span
            className={cn(
              "whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-tiny text-ink sm:hidden",
              hue.soft,
            )}
          >
            on: {entry.trigger}
          </span>
        </div>
        {/* Two lines on every card, so cards in a row end together. */}
        <p className="line-clamp-2 text-small text-ink-secondary sm:min-h-[2lh]">
          {entry.blurb}
        </p>
        <Link
          href={entry.href}
          data-cuelume-navigate="select"
          className="focus-ring -mx-1 -my-1 mt-0 inline-flex w-fit items-center gap-1 rounded-full px-1 py-1 font-display text-small font-medium text-ink transition-all duration-200 hover:gap-2 active:scale-[0.98]"
        >
          {entry.link}
          <ArrowRightIcon weight="bold" className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
