"use client";

import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { FEATURED, MORE } from "@/lib/effects";
import { EffectCard } from "./effect-card";
import { SectionHead } from "./section-head";
import { ShowMore } from "./show-more";

export function EffectsGrid() {
  const [open, setOpen] = useState(false);
  return (
    <section id="effects" className="flex scroll-mt-20 flex-col gap-7 sm:gap-12">
      <SectionHead eyebrow="The effects" title="Ten little effects, all live.">
        Every card runs the real library. Watch one, then try it yourself.
      </SectionHead>
      <div className="flex flex-col items-center gap-3 sm:gap-4">
        <Stagger
          play="view"
          gap={0.06}
          className="grid w-full grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
        >
          {FEATURED.map((entry, index) => (
            <StaggerItem key={entry.name} className="h-full">
              <EffectCard name={entry.name} index={index} />
            </StaggerItem>
          ))}
        </Stagger>
        {/* Four columns, not three, so the extras fill their rows. */}
        <div id="effects-more" hidden={!open} className="w-full">
          {open ? (
            <Stagger
              play="mount"
              gap={0.06}
              className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
            >
              {MORE.map((entry, index) => (
                <StaggerItem key={entry.name} className="h-full">
                  <EffectCard name={entry.name} index={index} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : null}
        </div>
        <ShowMore
          open={open}
          onToggle={() => setOpen(!open)}
          controls="effects-more"
          className="mt-4"
        />
      </div>
    </section>
  );
}
