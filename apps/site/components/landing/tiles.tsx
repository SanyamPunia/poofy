"use client";

import { usePoofy } from "@poofy/react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { EASE_OUT, STAGGER_ITEM, Stagger } from "@/components/motion/stagger";
import { setCursorEffect, useCursorEffect } from "@/components/site/cursor-effect";
import { Mark } from "@/components/site/marks";
import { type EffectEntry, FEATURED, MORE } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";
import { ShowMore } from "./show-more";

// Matches the `min-[35rem]` classes below.
const isWide = () => matchMedia("(width >= 35rem)").matches;
const canMove = () => matchMedia("(prefers-reduced-motion: no-preference)").matches;

/** A tile that joins when the list opens. */
const EXTRA: Variants = {
  hidden: () => (canMove() ? { opacity: 0, y: 6 } : { opacity: 1, y: 0 }),
  show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT } },
  // Wide screens hide the sixth tile at once, so the rest of its row goes with it.
  exit: () =>
    canMove() && !isWide()
      ? { opacity: 0, y: 6, transition: { duration: 0.15, ease: EASE_OUT } }
      : { opacity: 0, transition: { duration: 0 } },
};

const BOX: Variants = {
  lift: { y: -4, transition: { type: "spring", bounce: 0.4, duration: 0.35 } },
  press: { scale: 0.94, transition: { type: "spring", bounce: 0.4, duration: 0.35 } },
};

// Wide screens show rows of 5, so the sixth featured tile waits with the extras
// there. Phones show it from the start, to fill their second row of 3.
const SIXTH = FEATURED[5]?.name;

function Tile({
  entry,
  chosen,
  enters,
  className,
}: {
  entry: EffectEntry;
  chosen: boolean;
  /** Added when the list opens, after the hero's Stagger is done, so it plays its own entrance. */
  enters: boolean;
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
      variants={enters ? EXTRA : STAGGER_ITEM}
      initial={enters ? "hidden" : undefined}
      animate={enters ? "show" : undefined}
      exit={enters ? "exit" : undefined}
      whileHover="lift"
      whileTap="press"
      aria-pressed={chosen}
      onClick={() => setCursorEffect(entry.name)}
      data-fx-pad=""
      data-cuelume-select=""
      className={cn(
        "group focus-ring flex cursor-pointer select-none flex-col items-center gap-2 rounded-3xl [&_*]:pointer-events-none",
        HUE[entry.hue].text,
        className,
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
  // True when the list opened on a wide screen, where the sixth tile was hidden.
  const [sixthEnters, setSixthEnters] = useState(false);
  const toggle = useCallback((next: boolean) => {
    setOpen(next);
    setSixthEnters(next && isWide());
  }, []);
  // Open when the saved pick is one of the hidden tiles, so the chosen tile shows.
  useEffect(() => {
    if (MORE.some((e) => e.name === current) || (current === SIXTH && isWide()))
      toggle(true);
  }, [current, toggle]);
  return (
    // No `play`: it follows the hero's Stagger, so the tiles land last.
    <fieldset
      aria-label="Cursor effect"
      className="flex min-w-0 flex-col items-center gap-6"
    >
      {/* Three columns on phones, five on wider screens. The columns are the
          same open or closed, so opening only adds rows and the tiles in view
          never move. */}
      <div id="hero-tiles" className="contents">
        <Stagger
          gap={0.05}
          className="grid grid-cols-3 gap-x-4 gap-y-6 min-[35rem]:grid-cols-5 sm:gap-x-6 min-[52rem]:gap-x-10"
        >
          <AnimatePresence>
            {(open ? [...FEATURED, ...MORE] : FEATURED).map((entry, i) => (
              <Tile
                // A new key replays the entrance, so the sixth tile fades in
                // with the rest of its row.
                key={i === 5 && sixthEnters ? `${entry.name}-enter` : entry.name}
                enters={i > 5 || (i === 5 && sixthEnters)}
                entry={entry}
                chosen={entry.name === current}
                className={i === 5 && !open ? "min-[35rem]:hidden" : undefined}
              />
            ))}
          </AnimatePresence>
        </Stagger>
      </div>
      <ShowMore
        open={open}
        onToggle={() => toggle(!open)}
        controls="hero-tiles"
        count={
          <>
            <span className="min-[35rem]:hidden">{MORE.length}</span>
            <span className="max-[35rem]:hidden">{MORE.length + 1}</span>
          </>
        }
      />
    </fieldset>
  );
}
