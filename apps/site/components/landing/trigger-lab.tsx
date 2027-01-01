"use client";

import { usePoofy } from "@poofy/react";
import { AnimatePresence, motion } from "motion/react";
import type { Trigger } from "poofy";
import { useState } from "react";
import { TextMorph } from "torph/react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { useHeight } from "@/components/motion/use-height";
import { MarkSwap } from "@/components/site/mark-swap";
import { Mark } from "@/components/site/marks";
import { Choice } from "@/components/ui/choice";
import { CodeBlock } from "@/components/ui/code-block";
import { EFFECTS, type EffectName, FEATURED, getEffect } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { snippet } from "@/lib/snippet";
import { cueOf, EFFECT_TRIGGERS } from "@/lib/triggers";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";
import { ShowMore } from "./show-more";

const EFFECT_GRID = "grid grid-cols-2 gap-x-2 gap-y-3 sm:grid-cols-3";

/** Any effect on any trigger, with the code for it. */
export function TriggerLab() {
  const [name, setName] = useState<EffectName>("sparkle");
  const [trigger, setTrigger] = useState<Trigger>("click");
  const [plays, setPlays] = useState(0);
  const [more, setMore] = useState(false);
  // One grid in registry order. Folded, it holds the featured six and the
  // current pick, so a pick from the extras stays in view. Opening fades the
  // rest in at their places, and the pick glides to its own slot.
  const shown = more
    ? EFFECTS
    : EFFECTS.filter((e) => FEATURED.includes(e) || e.name === name);
  const [grid, gridHeight] = useHeight<HTMLDivElement>();
  const entry = getEffect(name);
  const info = EFFECT_TRIGGERS.find((t) => t.name === trigger);

  const ref = usePoofy<object, HTMLDivElement>(entry.effect, {
    on: trigger,
    // `filter` runs once per interaction that will play, so it doubles as a counter.
    filter: () => {
      setPlays((n) => n + 1);
      return true;
    },
  });

  const pick = (next: Partial<{ name: EffectName; trigger: Trigger }>) => {
    if (next.name) setName(next.name);
    if (next.trigger) setTrigger(next.trigger);
    setPlays(0);
  };

  return (
    <section className="flex flex-col gap-12">
      <SectionHead eyebrow="The triggers" title="Every way a mouse says hi.">
        Pick any effect and any of the eleven triggers. They all mix.
      </SectionHead>

      <Stagger play="view">
        {/* Stacked, the pad sits between the controls and the code, so a
            pick plays right under it. From lg, the controls and the code
            share the left column and the pad fills the right. The pad and
            the code sit flush with the card's padding, and the controls
            line up with them. */}
        <StaggerItem className="grid gap-3 rounded-3xl bg-surface p-2 sm:gap-4 sm:rounded-[2rem] sm:p-3 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[auto_1fr]">
          <div className="flex min-w-0 flex-col gap-6 px-1 pt-3 sm:pt-4 lg:pb-0">
            <fieldset className="flex w-full min-w-0 flex-col gap-3">
              <legend className="mb-3 font-display text-small font-medium text-ink-muted">
                Effect
              </legend>
              {/* A grid, not a wrapping row, so the names sit in even columns.
                  The frame tweens its height. Each option moves by position
                  only, so its text never scales. */}
              <motion.div
                animate={{ height: gridHeight }}
                initial={false}
                transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                // -m-4 and p-4: room for the chosen pill's soft shadow, which
                // reaches about 9 px to the side and 15 px down, and the focus
                // ring. The clip would cut them at the edges.
                className="-m-4 overflow-hidden"
              >
                <div ref={grid} id="lab-effects" className={cn(EFFECT_GRID, "p-4")}>
                  <AnimatePresence initial={false} mode="popLayout">
                    {shown.map((e) => (
                      <motion.div
                        key={e.name}
                        layout="position"
                        initial={{ opacity: 0, filter: "blur(4px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, filter: "blur(4px)" }}
                        transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                      >
                        <Choice
                          group="lab-effect"
                          selected={e.name === name}
                          onSelect={() => pick({ name: e.name })}
                          className="w-full"
                        >
                          <Mark name={e.name} className="size-7 shrink-0" />
                          {e.name}
                        </Choice>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
              <ShowMore
                open={more}
                onToggle={() => setMore(!more)}
                controls="lab-effects"
                className="self-start"
              />
            </fieldset>

            <fieldset className="flex w-full min-w-0 flex-col gap-3">
              <legend className="mb-3 font-display text-small font-medium text-ink-muted">
                Trigger
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {EFFECT_TRIGGERS.map((t) => (
                  <Choice
                    key={t.name}
                    look="chip"
                    group="lab-trigger"
                    selected={t.name === trigger}
                    onSelect={() => pick({ trigger: t.name })}
                  >
                    {t.name}
                  </Choice>
                ))}
              </div>
              <TextMorph as="p" className="min-h-12 text-small text-ink-secondary">
                {info?.blurb ?? ""}
              </TextMorph>
            </fieldset>
          </div>

          <div
            ref={ref}
            data-fx-pad=""
            className={cn(
              "paper relative flex min-h-64 min-w-0 cursor-pointer select-none flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl bg-raised shadow-tile sm:min-h-80 sm:rounded-[1.5rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 [&_*]:pointer-events-none",
              HUE[entry.hue].text,
            )}
          >
            <MarkSwap name={entry.name} className="size-24" />
            <TextMorph as="p" className="font-display text-lead font-medium text-ink">
              {cueOf(trigger)}
            </TextMorph>
            <p
              aria-live="polite"
              className="absolute bottom-4 font-display text-small text-ink-muted"
            >
              <TextMorph>
                {plays === 0
                  ? "Nothing yet"
                  : `Played ${plays} ${plays === 1 ? "time" : "times"}`}
              </TextMorph>
            </p>
          </div>

          <div className="min-w-0">
            <CodeBlock code={snippet(entry.name, trigger)} />
          </div>
        </StaggerItem>
      </Stagger>
    </section>
  );
}
