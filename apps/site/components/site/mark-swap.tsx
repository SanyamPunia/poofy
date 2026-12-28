"use client";

import { AnimatePresence, motion } from "motion/react";
import type { EffectName } from "@/lib/effects";
import { Mark } from "./marks";

/** A mark that springs out and the next one springs in when the effect changes. */
export function MarkSwap({ name, className }: { name: EffectName; className?: string }) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={name}
        initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={{ opacity: 0, scale: 0.6, rotate: 12 }}
        transition={{ type: "spring", bounce: 0.35, duration: 0.4 }}
        className="inline-flex"
      >
        <Mark name={name} className={className} />
      </motion.span>
    </AnimatePresence>
  );
}
