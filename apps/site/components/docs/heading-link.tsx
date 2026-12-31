"use client";

import { CheckIcon, HashIcon } from "@phosphor-icons/react";
import { play } from "cuelume";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * Covers a docs heading. A click scrolls smoothly to the heading's section,
 * puts its id in the URL and copies the link. The hash icon shows on hover,
 * and always on touch screens, which have no hover.
 *
 * It is a button, so "Copy page" leaves it out and reads the heading text.
 */
export function HeadingLink({ id, label }: { id: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const go = async () => {
    const target = document.getElementById(id);
    if (!target) return;
    // Scroll the window itself, to the spot the section's scroll-margin
    // leaves free under the sticky header.
    const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - margin,
      behavior: reduce ? "auto" : "smooth",
    });
    history.replaceState(history.state, "", `#${id}`);
    try {
      await navigator.clipboard.writeText(location.href);
    } catch {
      // Denied or not available. The scroll and the URL still changed.
      return;
    }
    play("select");
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={go}
      aria-label={`Copy link to ${label}`}
      className="focus-ring group/anchor absolute -inset-x-1.5 -inset-y-0.5 cursor-pointer rounded-lg"
    >
      <span
        aria-hidden="true"
        className="absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-md text-ink-muted opacity-0 transition-all duration-150 group-hover/anchor:bg-surface group-hover/anchor:text-ink group-hover/anchor:opacity-100 group-focus-visible/anchor:opacity-100 group-active/anchor:scale-[0.9] [@media(hover:none)]:opacity-60"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={copied ? "copied" : "link"}
            initial={{ opacity: 0, scale: 0.6, filter: "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.6, filter: "blur(3px)" }}
            transition={{ duration: 0.18 }}
            className="inline-flex"
          >
            {copied ? (
              <CheckIcon weight="bold" className="size-4" />
            ) : (
              <HashIcon weight="bold" className="size-4" />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
      <span role="status" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
    </button>
  );
}
