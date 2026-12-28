import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { EFFECTS } from "@/lib/effects";
import { EffectCard } from "./effect-card";
import { SectionHead } from "./section-head";

export function EffectsGrid() {
  return (
    <section id="effects" className="flex scroll-mt-20 flex-col gap-12">
      <SectionHead eyebrow="The effects" title="Six little effects, all live.">
        Every card runs the real library. Watch one, then try it yourself.
      </SectionHead>
      <Stagger
        play="view"
        gap={0.06}
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
      >
        {EFFECTS.map((entry, index) => (
          <StaggerItem key={entry.name}>
            <EffectCard name={entry.name} index={index} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
