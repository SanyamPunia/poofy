"use client";

import { usePoofy } from "@poofy/react";
import { motion, type Variants } from "motion/react";
import { STAGGER_ITEM, Stagger } from "@/components/motion/stagger";
import { Mark } from "@/components/site/marks";
import { EFFECTS, type EffectEntry } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";

const BOX: Variants = {
  lift: { y: -4, transition: { type: "spring", bounce: 0.4, duration: 0.35 } },
  press: { scale: 0.94, transition: { type: "spring", bounce: 0.4, duration: 0.35 } },
};

function Tile({ entry }: { entry: EffectEntry }) {
  const ref = usePoofy<object, HTMLDivElement>(entry.effect, { on: entry.trigger });
  return (
    // The root catches the pointer and never moves, so its hit box stays put.
    // Only the box inside lifts, through the "lift" and "press" labels this
    // root passes down. A box that caught its own hover would lift out from
    // under a pointer at its bottom edge, drop, and catch it again.
    <motion.div
      ref={ref}
      variants={STAGGER_ITEM}
      whileHover="lift"
      whileTap="press"
      data-fx-pad=""
      className={cn(
        "group flex cursor-pointer select-none flex-col items-center gap-2",
        HUE[entry.hue].text,
      )}
    >
      <motion.div
        variants={BOX}
        className="grid size-18 place-items-center rounded-3xl bg-raised shadow-soft ring-1 ring-stroke transition-colors duration-200 group-hover:ring-stroke-strong sm:size-22"
      >
        <Mark name={entry.name} className="size-12 sm:size-14" />
      </motion.div>
      <span className="font-display text-tiny font-medium text-ink-muted transition-colors duration-200 group-hover:text-ink">
        {entry.hint.toLowerCase()}
      </span>
    </motion.div>
  );
}

/** A row of effect tiles. Each one plays its own effect on its own trigger. */
export function Tiles() {
  return (
    // No `play`: it follows the hero's Stagger, so the tiles land last.
    <Stagger
      gap={0.05}
      className="flex flex-wrap items-end justify-center gap-x-6 gap-y-6 sm:gap-x-10"
    >
      {EFFECTS.map((entry) => (
        <Tile key={entry.name} entry={entry} />
      ))}
    </Stagger>
  );
}
