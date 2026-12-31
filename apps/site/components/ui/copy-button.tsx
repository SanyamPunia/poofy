"use client";

import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { play } from "cuelume";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Tooltip } from "./tooltip";

/** Copies `text`. The icon turns into a tick for a moment. */
export function CopyButton({
  text,
  label = "Copy",
  className,
  side,
}: {
  text: string;
  label?: string;
  /** Goes on the tooltip wrapper, the outermost element, so it can position the control. */
  className?: string;
  side?: "top" | "top-end" | "bottom";
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Denied or not available (an insecure origin). The tick stays off, so
      // the reader can see nothing was copied.
      return;
    }
    play("select");
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1400);
  };

  return (
    <Tooltip label={copied ? "Copied" : label} side={side} className={className}>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : label}
        className={cn(
          "focus-ring relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-secondary transition-all duration-200 hover:bg-surface-hover hover:text-ink active:scale-[0.98]",
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={copied ? "check" : "copy"}
            initial={{ opacity: 0, scale: 0.5, filter: "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.5, filter: "blur(3px)" }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.3 }}
            className="inline-flex"
          >
            {copied ? (
              <CheckIcon weight="bold" className="size-4" aria-hidden="true" />
            ) : (
              <CopyIcon weight="bold" className="size-4" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
      </button>
    </Tooltip>
  );
}
