"use client";

import { motion, stagger, type Variants } from "motion/react";
import type { ReactNode } from "react";

/** One easing for every entrance: quick out, soft landing. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const ITEM: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: EASE_OUT },
  },
};

interface StaggerProps {
  children: ReactNode;
  className?: string;
  /** Seconds between children. */
  gap?: number;
  delay?: number;
  /**
   * "mount" plays on load, "view" when it scrolls into view. Leave it out to
   * follow a parent Stagger, so nested groups run as one sequence.
   */
  play?: "mount" | "view";
}

/** Reveals its StaggerItem children one after another. */
export function Stagger({
  children,
  className,
  gap = 0.07,
  delay = 0,
  play,
}: StaggerProps) {
  const variants: Variants = {
    hidden: {},
    show: { transition: { delayChildren: stagger(gap, { startDelay: delay }) } },
  };
  const trigger =
    play === "mount"
      ? { initial: "hidden", animate: "show" }
      : play === "view"
        ? {
            initial: "hidden",
            whileInView: "show",
            viewport: { once: true, amount: 0.2 },
          }
        : {};
  return (
    <motion.div variants={variants} className={className} {...trigger}>
      {children}
    </motion.div>
  );
}

/** One step of a Stagger. `as="li"` keeps it valid inside a list. */
export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li";
}) {
  const Item = as === "li" ? motion.li : motion.div;
  return (
    <Item variants={ITEM} className={className}>
      {children}
    </Item>
  );
}

export { ITEM as STAGGER_ITEM };
