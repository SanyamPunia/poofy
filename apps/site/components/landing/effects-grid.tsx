import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { EFFECTS } from "@/lib/effects";
import { EffectCard } from "./effect-card";
import { SectionHead } from "./section-head";

export function EffectsGrid() {
  return (
    <section id="effects" className="flex scroll-mt-20 flex-col gap-12">
      <SectionHead eyebrow="The effects" title="Six little effects, all live.">
        Every card below runs the real library. Go on, try them.
      </SectionHead>
      <Stagger
        play="view"
        gap={0.06}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {EFFECTS.map((entry) => (
          <StaggerItem key={entry.name}>
            <EffectCard name={entry.name} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
