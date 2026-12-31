"use client";

import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { play } from "cuelume";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Tooltip } from "./tooltip";

/** How long the shimmer takes to cross the copied text, in ms. */
const SHIMMER_MS = 900;

/**
 * Sweeps a band of mark hues from right to left across the copied text, and
 * makes it bolder for a moment. It runs on the `code` inside the nearest
 * `data-code` element: the install pill or the code block that holds this
 * button.
 */
function shimmer(button: HTMLElement) {
  const code = button.closest("[data-code]")?.querySelector("code");
  if (!code) return;
  code.classList.add("copy-shimmer");
  // The weight swells and settles with the band. JetBrains Mono keeps one
  // advance width at every weight, so the text does not shift.
  const weight = Number(getComputedStyle(code).fontWeight);
  code.animate(
    [
      { fontWeight: weight },
      { fontWeight: weight + 200, offset: 0.45 },
      { fontWeight: weight },
    ],
    { duration: SHIMMER_MS, easing: "ease-in-out" },
  );
  code
    .animate([{ backgroundPosition: "0% 0" }, { backgroundPosition: "100% 0" }], {
      duration: SHIMMER_MS,
      easing: "cubic-bezier(0.45, 0, 0.55, 1)",
    })
    .finished.finally(() => code.classList.remove("copy-shimmer"));
}

/**
 * Copies `text`. The icon turns into a tick for a moment. With `shimmer`, the
 * copied text also shimmers. Only the hero install command uses it.
 */
export function CopyButton({
  text,
  label = "Copy",
  className,
  side,
  shimmer: withShimmer = false,
}: {
  text: string;
  label?: string;
  /** Goes on the tooltip wrapper, the outermost element, so it can position the control. */
  className?: string;
  side?: "top" | "top-end" | "bottom";
  shimmer?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const still = useReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Denied or not available (an insecure origin). The tick stays off, so
      // the reader can see nothing was copied.
      return;
    }
    play("select");
    if (withShimmer && !still) shimmer(button);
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
