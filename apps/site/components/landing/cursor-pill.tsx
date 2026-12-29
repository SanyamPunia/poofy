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

/** Whether the element with this id is out of view. False until measured. */
function useScrolledPast(id: string): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setPast(!entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [id]);
  return past;
}

/**
 * A floating picker for the cursor effect. It shows once the hero, which has
 * the big picker, is out of view.
 */
export function CursorPill() {
  const current = useCursorEffect();
  const shown = useScrolledPast("hero");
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
          className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4"
        >
          <fieldset
            aria-label="Cursor effect"
            className="flex min-w-0 items-center gap-1 rounded-full bg-raised p-1 shadow-soft ring-1 ring-stroke"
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
