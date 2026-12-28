import { CodeTabs } from "@/components/landing/code-tabs";
import { EffectsGrid } from "@/components/landing/effects-grid";
import { Facts } from "@/components/landing/facts";
import { Finale } from "@/components/landing/finale";
import { Hero } from "@/components/landing/hero";
import { SectionHead } from "@/components/landing/section-head";
import { TriggerLab } from "@/components/landing/trigger-lab";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <>
      <Hero />
      <div className={cn(PAGE_WIDTH, "flex flex-col gap-32")}>
        <EffectsGrid />
        <TriggerLab />
        <section className="flex flex-col items-center gap-10">
          <SectionHead eyebrow="Getting started" title="Two lines, and you are done.">
            Import the core and one effect. Only what you import ships.
          </SectionHead>
          <Stagger play="view" className="flex w-full justify-center">
            <StaggerItem className="flex w-full justify-center">
              <CodeTabs />
            </StaggerItem>
          </Stagger>
        </section>
        <section className="flex flex-col gap-12">
          <SectionHead eyebrow="Under the hood" title="Small, polite and quick." />
          <Facts />
        </section>
        <Stagger play="view">
          <StaggerItem>
            <Finale />
          </StaggerItem>
        </Stagger>
      </div>
    </>
  );
}
