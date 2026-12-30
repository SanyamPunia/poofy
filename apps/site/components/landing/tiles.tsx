"use client";

import { usePoofy } from "@poofy/react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { useEffect, useState } from "react";
import { EASE_OUT, STAGGER_ITEM, Stagger } from "@/components/motion/stagger";
import { setCursorEffect, useCursorEffect } from "@/components/site/cursor-effect";
import { Mark } from "@/components/site/marks";
import { type EffectEntry, FEATURED, MORE } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";
import { ShowMore } from "./show-more";

const phoneMotion = () =>
  matchMedia("(width < 35rem) and (prefers-reduced-motion: no-preference)").matches;

const EXTRA: Variants = {
  hidden: () => (phoneMotion() ? { opacity: 0, y: 6 } : { opacity: 1, y: 0 }),
  show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT } },
  exit: () =>
    phoneMotion()
      ? { opacity: 0, y: 6, transition: { duration: 0.15, ease: EASE_OUT } }
      : { opacity: 0, transition: { duration: 0 } },
};

const BOX: Variants = {
  lift: { y: -4, transition: { type: "spring", bounce: 0.4, duration: 0.35 } },
  press: { scale: 0.94, transition: { type: "spring", bounce: 0.4, duration: 0.35 } },
};

function Tile({ entry, chosen }: { entry: EffectEntry; chosen: boolean }) {
  const ref = usePoofy<object, HTMLButtonElement>(entry.effect, { on: entry.trigger });
  const extra = MORE.includes(entry);
  return (
    // The root catches the pointer and never moves, so its hit box stays put.
    // Only the box inside lifts, through the "lift" and "press" labels this
    // root passes down. A box that caught its own hover would lift out from
    // under a pointer at its bottom edge, drop, and catch it again.
    <motion.button
      ref={ref}
      type="button"
      variants={extra ? EXTRA : STAGGER_ITEM}
      initial={extra ? "hidden" : undefined}
      animate={extra ? "show" : undefined}
      exit={extra ? "exit" : undefined}
      // Going from 6 to 5 columns moves a tile to the next row. Glide it there.
      layout="position"
      whileHover="lift"
      whileTap="press"
      aria-pressed={chosen}
      onClick={() => setCursorEffect(entry.name)}
      data-fx-pad=""
      data-cuelume-select=""
      className={cn(
        "group focus-ring flex cursor-pointer select-none flex-col items-center gap-2 rounded-3xl [&_*]:pointer-events-none",
        HUE[entry.hue].text,
      )}
    >
      <motion.span
        variants={BOX}
        className={cn(
          "grid size-18 max-[20rem]:size-16 place-items-center rounded-3xl bg-raised shadow-soft ring-1 transition-colors duration-200 sm:size-22",
          chosen ? "ring-stroke-strong" : "ring-stroke group-hover:ring-stroke-strong",
        )}
      >
        <Mark name={entry.name} className="size-12 sm:size-14" />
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
      className="flex min-w-0 flex-col items-center gap-6"
    >
      {/* Three columns on phones; one row of 6 or 5 + 5 on wider screens. */}
      <div id="hero-tiles" className="contents">
        <Stagger
          gap={0.05}
          className={cn(
            "grid gap-x-4 gap-y-6 sm:gap-x-6 min-[52rem]:gap-x-10",
            // Phones keep 3 columns open or closed, so opening only adds rows
            // and the tiles in view never move.
            "grid-cols-3",
            open ? "min-[35rem]:grid-cols-5" : "min-[35rem]:grid-cols-6",
          )}
        >
          <AnimatePresence>
            {(open ? [...FEATURED, ...MORE] : FEATURED).map((entry) => (
              <Tile key={entry.name} entry={entry} chosen={entry.name === current} />
            ))}
          </AnimatePresence>
        </Stagger>
      </div>
      <ShowMore open={open} onToggle={() => setOpen(!open)} controls="hero-tiles" />
    </fieldset>
  );
}
