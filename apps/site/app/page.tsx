import type { Metadata } from "next";
import { CursorPill } from "@/components/landing/cursor-pill";
import { EffectsGrid } from "@/components/landing/effects-grid";
import { Facts } from "@/components/landing/facts";
import { Finale } from "@/components/landing/finale";
import { Hero } from "@/components/landing/hero";
import { QuickStart } from "@/components/landing/quick-start";
import { SectionHead } from "@/components/landing/section-head";
import { TriggerLab } from "@/components/landing/trigger-lab";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { GITHUB_URL, NAME, PAGE_WIDTH, SITE_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: NAME,
  description:
    "Small canvas effects that play at the pointer on a click, a press, a drag, a hold or a scroll. Plain JavaScript or React.",
  url: SITE_URL,
  codeRepository: GITHUB_URL,
  programmingLanguage: "TypeScript",
  license: "https://opensource.org/license/mit",
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: the only way to write a JSON-LD script body, and SCHEMA is a constant in this file
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(SCHEMA).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <div className={cn(PAGE_WIDTH, "flex flex-col gap-32")}>
        <EffectsGrid />
        <TriggerLab />
        <QuickStart />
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
      <CursorPill />
    </>
  );
}
