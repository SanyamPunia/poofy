"use client";

import { CaretDownIcon } from "@phosphor-icons/react";
import { TextMorph } from "torph/react";
import { Button } from "@/components/ui/button";
import { MORE } from "@/lib/effects";
import { cn } from "@/lib/utils";

/** Reveals the effects past the featured six. */
export function ShowMore({
  open,
  onToggle,
  controls,
  className,
}: {
  open: boolean;
  onToggle: () => void;
  /** Id of the element that holds the extra effects. */
  controls: string;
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
      <TextMorph as="span" className="align-baseline!">
        {open ? "Show less" : `Show ${MORE.length} more`}
      </TextMorph>
      <CaretDownIcon
        weight="bold"
        aria-hidden="true"
        className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")}
      />
    </Button>
  );
}
