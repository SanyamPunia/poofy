"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { setCursorEffect, useCursorEffect } from "@/components/site/cursor-effect";
import { Mark } from "@/components/site/marks";
import { Choice } from "@/components/ui/choice";
import { Tooltip } from "@/components/ui/tooltip";
import { FEATURED, getEffect } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";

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
            className="pointer-events-auto flex min-w-0 items-center gap-1 rounded-full max-[20rem]:gap-0 bg-raised p-1 shadow-soft ring-1 ring-stroke"
          >
            <span className="px-3 font-display text-small font-medium text-ink-muted max-sm:hidden">
              Your cursor
            </span>
            {entries.map((entry) => {
              const chosen = entry.name === current;
              return (
                <Tooltip key={entry.name} label={entry.name}>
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
                        "size-6 transition-opacity duration-200",
                        chosen ? "opacity-100" : "opacity-55 group-hover/tip:opacity-100",
                      )}
                    />
                  </Choice>
                </Tooltip>
              );
            })}
          </fieldset>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
