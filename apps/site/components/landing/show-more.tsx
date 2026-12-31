"use client";

import { CaretDownIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { MORE } from "@/lib/effects";
import { cn } from "@/lib/utils";

/** Reveals the effects past the featured six. */
export function ShowMore({
  open,
  onToggle,
  controls,
  count = MORE.length,
  className,
}: {
  open: boolean;
  onToggle: () => void;
  /** Id of the element that holds the extra effects. */
  controls: string;
  /** How many effects are hidden, when it is not just the ones past the six. */
  count?: ReactNode;
  className?: string;
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className={className}
    >
      {open ? "Show less" : <span>Show {count} more</span>}
      <CaretDownIcon
        weight="bold"
        aria-hidden="true"
        className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")}
      />
    </Button>
  );
}
