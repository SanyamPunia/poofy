"use client";

import { usePoofy } from "@poofy/react";
import { motion, type Variants } from "motion/react";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { STAGGER_ITEM, Stagger } from "@/components/motion/stagger";
import { setCursorEffect, useCursorEffect } from "@/components/site/cursor-effect";
import { Mark } from "@/components/site/marks";
import { type EffectEntry, FEATURED, MORE } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";
import { ShowMore } from "./show-more";

const BOX: Variants = {
  lift: { y: -4, transition: { type: "spring", bounce: 0.4, duration: 0.35 } },
  press: { scale: 0.94, transition: { type: "spring", bounce: 0.4, duration: 0.35 } },
};

function Tile({
  entry,
  chosen,
  className,
}: {
  entry: EffectEntry;
  chosen: boolean;
  className?: string;
}) {
  const ref = usePoofy<object, HTMLButtonElement>(entry.effect, { on: entry.trigger });
  return (
    // The root catches the pointer and never moves, so its hit box stays put.
    // Only the box inside lifts, through the "lift" and "press" labels this
    // root passes down. A box that caught its own hover would lift out from
    // under a pointer at its bottom edge, drop, and catch it again.
    <motion.button
      ref={ref}
      type="button"
      variants={STAGGER_ITEM}
      whileHover="lift"
      whileTap="press"
      aria-pressed={chosen}
      onClick={() => setCursorEffect(entry.name)}
      data-fx-pad=""
      data-cuelume-select=""
      className={cn(
        "group focus-ring flex w-full cursor-pointer select-none flex-col items-center gap-2 rounded-3xl md:w-auto [&_*]:pointer-events-none",
        HUE[entry.hue].text,
        className,
      )}
    >
      <motion.span
        variants={BOX}
        className={cn(
          "grid aspect-square w-full place-items-center rounded-3xl bg-raised shadow-soft ring-1 transition-colors duration-200 md:size-22",
          chosen ? "ring-stroke-strong" : "ring-stroke group-hover:ring-stroke-strong",
        )}
      >
        <Mark name={entry.name} className="size-14" />
      </motion.span>
      <span
        className={cn(
          "relative font-display text-tiny font-medium transition-colors duration-200",
          chosen ? "text-ink" : "text-ink-muted group-hover:text-ink",
        )}
      >
        {entry.name}
        {chosen ? (
          <motion.span
            layoutId="hero-cursor-pick"
            aria-hidden="true"
            className="absolute top-full left-1/2 mt-1 size-1 -translate-x-1/2 rounded-full bg-ink"
          />
        ) : null}
      </span>
    </motion.button>
  );
}

// A last tile alone on its row sits in the middle column on phones.
const LAST = MORE.length % 3 === 1 ? "max-md:col-start-2" : undefined;

const GROUP =
  "grid w-full grid-cols-3 items-start gap-6 md:flex md:w-auto md:flex-wrap md:justify-center lg:gap-x-10";

/**
 * A row of effect tiles. Each plays its own effect on its own trigger, and a
 * click makes it the effect for every click on the page.
 */
export function Tiles() {
  const current = useCursorEffect();
  const [open, setOpen] = useState(false);
  // Open when the saved pick is one of the extras, so the chosen tile shows.
  useEffect(() => {
    if (MORE.some((e) => e.name === current)) setOpen(true);
  }, [current]);
  return (
    // No `play`: it follows the hero's Stagger, so the tiles land last.
    <fieldset
      aria-label="Cursor effect"
      className="flex w-full min-w-0 flex-col items-center gap-6 md:w-auto"
    >
      {/* Below md, six tiles do not fit one row, so they sit in three columns
          (as wide as the buttons above on phones): the six read as two full
          rows and the extras continue the same columns. From md, one row of
          six and one of the extras, with the wider gap from lg. */}
      <div className="flex w-full max-w-sm flex-col items-center md:w-auto md:max-w-none">
        <Stagger gap={0.05} className={GROUP}>
          {FEATURED.map((entry) => (
            <Tile key={entry.name} entry={entry} chosen={entry.name === current} />
          ))}
        </Stagger>
        <Reveal open={open} id="hero-more">
          <div className={cn(GROUP, "pt-6")}>
            {MORE.map((entry, i) => (
              <Tile
                key={entry.name}
                entry={entry}
                chosen={entry.name === current}
                className={i === MORE.length - 1 ? LAST : undefined}
              />
            ))}
          </div>
        </Reveal>
      </div>
      <ShowMore open={open} onToggle={() => setOpen(!open)} controls="hero-more" />
    </fieldset>
  );
}
