"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { mask } from "torph/plugins/mask";
import { words } from "torph/plugins/words";
import { TextMorph } from "torph/react";
import { EASE_OUT } from "@/components/motion/stagger";
import { setCursorEffect, useCursorEffect } from "@/components/site/cursor-effect";
import { Mark } from "@/components/site/marks";
import { Choice } from "@/components/ui/choice";
import { FEATURED, getEffect } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";

const OPEN_MS = 350;
const CLOSE_MS = 90;
const WARM_MS = 400;

// Center the visible artwork within each 32px SVG, including its pointer.
const MARK_OFFSET = {
  confetti: "translate-x-0.5 translate-y-0.75",
  ripple: "translate-x-0.5 translate-y-0.5",
  sparkle: "translate-x-0.75 translate-y-0.5",
  pop: "translate-y-0.5",
  trail: "translate-x-0.25 -translate-y-0.5",
  charge: "translate-x-0.5 translate-y-0.25",
  poof: "translate-x-0.75 translate-y-0.25",
  burst: "translate-x-0.5 translate-y-0.25",
  hearts: "translate-x-0.5 translate-y-0.5",
  bubbles: "translate-x-0.75 translate-y-0.75",
};

/** Keep the floating picker off the hero tiles and the footer links. */
function usePickerVisible(): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const inView = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      setVisible(inView.size === 0);
    });
    for (const el of document.querySelectorAll("#hero, footer")) io.observe(el);
    return () => io.disconnect();
  }, []);
  return visible;
}

export function CursorPill() {
  const current = useCursorEffect();
  const shown = usePickerVisible();
  const [tip, setTip] = useState({ label: "", x: 0, open: false, instant: true });
  const textMotion = useRef({ x: 0, from: "right" as "left" | "right" });
  const [tipText] = useState(() => [
    words(),
    mask({ from: () => textMotion.current.from, clear: 0, stagger: 0 }),
  ]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wanted = useRef<HTMLElement | null>(null);
  const warmUntil = useRef(0);
  const closeTip = useCallback(() => {
    clearTimeout(timer.current);
    wanted.current = null;
    if (warmUntil.current === Infinity) warmUntil.current = performance.now() + WARM_MS;
    setTip((tip) => (tip.open ? { ...tip, open: false } : tip));
  }, []);
  const hideTip = () => {
    clearTimeout(timer.current);
    wanted.current = null;
    timer.current = setTimeout(closeTip, CLOSE_MS);
  };
  const showTip = (el: HTMLElement, keyboard = false) => {
    if (wanted.current === el && !keyboard) return;
    clearTimeout(timer.current);
    wanted.current = el;
    const reveal = () => {
      if (wanted.current !== el || !el.isConnected) return;
      warmUntil.current = Infinity;
      const x = el.offsetLeft + el.offsetWidth / 2;
      textMotion.current = { x, from: x < textMotion.current.x ? "left" : "right" };
      setTip((tip) => ({
        label: el.getAttribute("aria-label") ?? "",
        x,
        open: true,
        instant:
          keyboard || !tip.open || matchMedia("(prefers-reduced-motion: reduce)").matches,
      }));
    };
    if (keyboard || performance.now() < warmUntil.current) reveal();
    else timer.current = setTimeout(reveal, OPEN_MS);
  };
  useEffect(() => {
    if (!shown) closeTip();
  }, [shown, closeTip]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeTip();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", closeTip, true);
    window.addEventListener("resize", closeTip);
    window.addEventListener("blur", closeTip);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", closeTip, true);
      window.removeEventListener("resize", closeTip);
      window.removeEventListener("blur", closeTip);
    };
  }, [closeTip]);
  // The featured six, plus the current pick when it is one of the extras.
  const entries = FEATURED.some((e) => e.name === current)
    ? FEATURED
    : [...FEATURED, getEffect(current)];
  return (
    <AnimatePresence>
      {shown ? (
        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: 16, filter: "blur(4px)" }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
          className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-2"
        >
          <fieldset
            aria-label="Cursor effect"
            className="pointer-events-auto relative flex min-w-0 items-center gap-1 rounded-full max-[20rem]:gap-0 bg-raised p-1 shadow-soft ring-1 ring-stroke md:origin-bottom md:scale-115"
            onPointerOver={(event) => {
              if (
                event.pointerType !== "mouse" ||
                !matchMedia("(hover: hover) and (pointer: fine)").matches
              )
                return;
              const button = (event.target as Element)
                .closest("[data-cursor-option]")
                ?.querySelector("button");
              if (button) showTip(button);
              // Keep the label across icon gaps, but hide it over the heading.
              else if (event.target !== event.currentTarget) hideTip();
            }}
            onPointerLeave={hideTip}
            onFocus={(event) => {
              if (event.target.matches("button:focus-visible"))
                showTip(event.target, true);
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) closeTip();
            }}
          >
            {/* One persistent label moves across the gaps instead of reopening. */}
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ x: tip.x, opacity: tip.open ? 1 : 0 }}
              transition={{
                duration: tip.instant ? 0 : 0.2,
                ease: EASE_OUT,
              }}
              className="pointer-events-none absolute bottom-full left-0 z-50 mb-2"
            >
              <span className="block -translate-x-1/2 whitespace-nowrap rounded-full bg-inverse px-2.5 py-1 font-sans text-tiny text-on-inverse">
                <TextMorph
                  plugins={tipText}
                  duration={tip.instant ? 0 : 200}
                  ease={`cubic-bezier(${EASE_OUT.join(",")})`}
                >
                  {tip.label}
                </TextMorph>
              </span>
            </motion.span>
            <span className="px-3 font-display text-small font-medium text-ink-muted max-sm:hidden">
              Your cursor
            </span>
            {entries.map((entry) => {
              const chosen = entry.name === current;
              return (
                <span
                  key={entry.name}
                  data-cursor-option=""
                  className="group/tip -mx-0.5 inline-flex px-0.5 max-[20rem]:mx-0 max-[20rem]:px-0"
                >
                  <Choice
                    look="icon"
                    group="cursor-pill"
                    selected={chosen}
                    aria-label={entry.name}
                    onSelect={() => setCursorEffect(entry.name)}
                    className={HUE[entry.hue].text}
                  >
                    <Mark
                      name={entry.name}
                      className={cn(
                        "pointer-events-none size-8 transition-opacity duration-200",
                        MARK_OFFSET[entry.name],
                        chosen ? "opacity-100" : "opacity-55 group-hover/tip:opacity-100",
                      )}
                    />
                  </Choice>
                </span>
              );
            })}
          </fieldset>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
