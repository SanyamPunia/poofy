"use client";

import type { ReactNode } from "react";
import { TextMorph } from "torph/react";
import { cn } from "@/lib/utils";

type Side = "top" | "top-end" | "bottom";

const SIDE: Record<Side, string> = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 group-hover/tip:translate-y-0 group-has-focus-visible/tip:translate-y-0",
  // The two below are right-aligned to their control. They are used at the
  // right edge of a container, where a centered label would run past the
  // screen on phones.
  "top-end":
    "bottom-full right-0 mb-2 translate-y-1 group-hover/tip:translate-y-0 group-has-focus-visible/tip:translate-y-0",
  bottom:
    "top-full right-0 mt-2 -translate-y-1 group-hover/tip:translate-y-0 group-has-focus-visible/tip:translate-y-0",
};

/**
 * A CSS tooltip: shows on hover and on keyboard focus of the wrapped control.
 * The label is decorative, so the control keeps its own `aria-label`. A label
 * that changes in place (Copy, Copied) morphs.
 */
export function Tooltip({
  label,
  children,
  className,
  side = "top",
}: {
  label: string;
  children: ReactNode;
  className?: string;
  /** "top-end" for copy buttons at a right edge, "bottom" in the header. */
  side?: Side;
}) {
  return (
    <span className={cn("group/tip relative inline-flex", className)}>
      {children}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute z-50 whitespace-nowrap rounded-full bg-inverse px-2.5 py-1 font-sans text-tiny text-on-inverse opacity-0 transition-all duration-150 group-hover/tip:opacity-100 group-has-focus-visible/tip:opacity-100",
          SIDE[side],
        )}
      >
        <TextMorph>{label}</TextMorph>
      </span>
    </span>
  );
}
