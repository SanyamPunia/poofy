"use client";

import type { ReactNode } from "react";
import { TextMorph } from "torph/react";
import { cn } from "@/lib/utils";

type Side = "top" | "bottom" | "left";

const SIDE: Record<Side, string> = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 group-hover/tip:translate-y-0 group-has-focus-visible/tip:translate-y-0",
  // Right-aligned to its control: it is used at the right edge of the header,
  // where a centered label would run past the screen.
  bottom:
    "top-full right-0 mt-2 -translate-y-1 group-hover/tip:translate-y-0 group-has-focus-visible/tip:translate-y-0",
  left: "top-1/2 right-full mr-2 translate-x-1 -translate-y-1/2 group-hover/tip:translate-x-0 group-has-focus-visible/tip:translate-x-0",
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
  /** "left" for controls at the top of a clipped container, "bottom" in the header. */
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
