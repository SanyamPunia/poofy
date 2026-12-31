"use client";

import { AnimatePresence, motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0, 0, 1] as const;

// The fade and the height are staggered so clipping only ever cuts content
// that is invisible: opening grows the height and then fades the content in,
// closing fades the content out and then shrinks the height. Both fades take
// the same time. The names are unique so the variants do not reach a child's
// own `hidden` and `show`.
const FOLD: Variants = {
  folded: {
    height: 0,
    opacity: 0,
    filter: "blur(4px)",
    overflow: "hidden",
    transition: {
      opacity: { duration: 0.15, ease: EASE },
      filter: { duration: 0.15, ease: EASE },
      height: { duration: 0.22, ease: EASE, delay: 0.08 },
    },
  },
  // It clips while it moves, then shows overflow at rest, so hover lifts and
  // shadows are not cut off.
  unfolded: {
    height: "auto",
    opacity: 1,
    filter: "blur(0px)",
    overflow: "hidden",
    transitionEnd: { overflow: "visible" },
    transition: {
      height: { duration: 0.22, ease: EASE },
      opacity: { duration: 0.15, ease: EASE, delay: 0.08 },
      filter: { duration: 0.15, ease: EASE, delay: 0.08 },
    },
  },
};

/** Opens and closes its children like an accordion. */
export function Reveal({
  open,
  id,
  children,
  className,
}: {
  open: boolean;
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="reveal"
          id={id}
          variants={FOLD}
          initial="folded"
          animate="unfolded"
          exit="folded"
          className={cn("w-full", className)}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
