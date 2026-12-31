"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Look = "pill" | "chip" | "tab" | "icon";

const LOOK: Record<Look, { base: string; on: string; off: string; fill: string }> = {
  // An effect or a tab: the chosen one sits on a raised pill.
  // The hover fill sits in `base`, so a clicked pill keeps its background
  // while the sliding fill travels to it, instead of going blank first.
  pill: {
    base: "h-10 pr-4 pl-1.5 font-display font-medium hover:bg-surface-hover",
    on: "text-ink",
    off: "text-ink-secondary hover:text-ink",
    fill: "bg-raised shadow-soft ring-1 ring-stroke",
  },
  // A tab in a code block header.
  tab: {
    base: "h-7 px-3 font-display font-medium",
    on: "text-ink",
    off: "text-ink-muted hover:text-ink",
    fill: "bg-surface ring-1 ring-stroke",
  },
  // An icon-only option, such as an effect mark in the cursor pill.
  icon: {
    base: "size-9 justify-center",
    // Dim the icon itself, never the button: opacity on the button would
    // give it its own stacking context, and the sliding fill would cover it.
    on: "",
    off: "",
    fill: "bg-surface ring-1 ring-stroke",
  },
  // A trigger name: mono, and the chosen one inverts.
  chip: {
    base: "h-9 px-3.5 font-mono",
    on: "text-on-inverse",
    off: "bg-raised text-ink-secondary ring-1 ring-stroke hover:text-ink hover:ring-stroke-strong",
    fill: "bg-inverse",
  },
};

interface ChoiceProps {
  selected: boolean;
  onSelect: () => void;
  /** The same id for every choice in one group, so the fill slides between them. */
  group: string;
  look?: Look;
  className?: string;
  /** Required when the children have no text, as in the icon look. */
  "aria-label"?: string;
  children: ReactNode;
}

/** One option in a row of options. The selected fill slides to the new choice. */
export function Choice({
  selected,
  onSelect,
  group,
  look = "pill",
  className,
  "aria-label": label,
  children,
}: ChoiceProps) {
  const l = LOOK[look];
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={onSelect}
      data-cuelume-select=""
      className={cn(
        "focus-ring relative inline-flex shrink-0 cursor-pointer items-center rounded-full text-small transition-all duration-200 active:scale-[0.98]",
        l.base,
        selected ? l.on : l.off,
        className,
      )}
    >
      {selected ? (
        // Only the fill carries layoutId. Text never sits in a layout
        // animation, because a layout change scales its element.
        <motion.span
          layoutId={group}
          aria-hidden="true"
          className={cn("absolute inset-0 z-1 rounded-full", l.fill)}
          style={{ borderRadius: 9999 }}
          transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
        />
      ) : null}
      {/* No option makes its own stacking context, so every fill (z-1) and
          every label (z-2) share one. A sliding fill passes over the other
          options' backgrounds and under all of their labels. */}
      <span className="relative z-2 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
