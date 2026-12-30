"use client";

import { usePoofy } from "@poofy/react";
import type { Trigger } from "poofy";
import { useState } from "react";
import { TextMorph } from "torph/react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { MarkSwap } from "@/components/site/mark-swap";
import { Mark } from "@/components/site/marks";
import { Choice } from "@/components/ui/choice";
import { CodeBlock } from "@/components/ui/code-block";
import { type EffectName, FEATURED, getEffect, MORE } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { snippet } from "@/lib/snippet";
import { cueOf, TRIGGERS } from "@/lib/triggers";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";
import { ShowMore } from "./show-more";

/** Any effect on any trigger, with the code for it. */
export function TriggerLab() {
  const [name, setName] = useState<EffectName>("sparkle");
  const [trigger, setTrigger] = useState<Trigger>("click");
  const [plays, setPlays] = useState(0);
  const [more, setMore] = useState(false);
  // Folded, the six plus the current pick when it is one of the extras.
  const effects = more
    ? [...FEATURED, ...MORE]
    : FEATURED.some((e) => e.name === name)
      ? FEATURED
      : [...FEATURED, getEffect(name)];
  const entry = getEffect(name);
  const info = TRIGGERS.find((t) => t.name === trigger);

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
        <StaggerItem className="grid gap-4 rounded-[2rem] bg-surface p-3 lg:grid-cols-[1fr_1.15fr]">
          <div className="flex min-w-0 flex-col gap-6 p-4">
            <fieldset className="flex w-full min-w-0 flex-col gap-3">
              <legend className="mb-3 font-display text-small font-medium text-ink-muted">
                Effect
              </legend>
              <div id="lab-effects" className="flex flex-wrap gap-2">
                {effects.map((e) => (
                  <Choice
                    key={e.name}
                    group="lab-effect"
                    selected={e.name === name}
                    onSelect={() => pick({ name: e.name })}
                  >
                    <Mark name={e.name} className="size-7" />
                    {e.name}
                  </Choice>
                ))}
                <ShowMore
                  open={more}
                  onToggle={() => setMore(!more)}
                  controls="lab-effects"
                />
              </div>
            </fieldset>

            <fieldset className="flex w-full min-w-0 flex-col gap-3">
              <legend className="mb-3 font-display text-small font-medium text-ink-muted">
                Trigger
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {TRIGGERS.map((t) => (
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
              <TextMorph
                as="p"
                className="min-h-12 text-small text-ink-secondary max-sm:[&>[torph-text]]:whitespace-normal!"
              >
                {info?.blurb ?? ""}
              </TextMorph>
            </fieldset>

            <CodeBlock code={snippet(entry.name, trigger)} />
          </div>

          <div
            ref={ref}
            data-fx-pad=""
            className={cn(
              "paper relative flex min-h-80 min-w-0 cursor-pointer select-none flex-col items-center justify-center gap-4 overflow-hidden rounded-[1.5rem] bg-raised [&_*]:pointer-events-none",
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
        </StaggerItem>
      </Stagger>
    </section>
  );
}
