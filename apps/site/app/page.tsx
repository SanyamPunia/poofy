import { CursorPill } from "@/components/landing/cursor-pill";
import { EffectsGrid } from "@/components/landing/effects-grid";
import { Facts } from "@/components/landing/facts";
import { Finale } from "@/components/landing/finale";
import { Hero } from "@/components/landing/hero";
import { QuickStart } from "@/components/landing/quick-start";
import { SectionHead } from "@/components/landing/section-head";
import { TriggerLab } from "@/components/landing/trigger-lab";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <>
      <Hero />
      <div className={cn(PAGE_WIDTH, "flex flex-col gap-20 sm:gap-32")}>
        <EffectsGrid />
        <TriggerLab />
        <QuickStart />
        <section className="flex flex-col gap-7 sm:gap-12">
          <SectionHead eyebrow="Under the hood" title="Small, polite and quick." />
          <Facts />
        </section>
        <Stagger play="view">
          <StaggerItem>
            <Finale />
          </StaggerItem>
        </Stagger>
      </div>
      <CursorPill />
    </>
  );
}
