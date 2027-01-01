"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { useHeight } from "@/components/motion/use-height";
import { Mark } from "@/components/site/marks";
import { ButtonLink } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { CATEGORIES, type CategoryId, getCategory } from "@/lib/categories";
import { EffectCard } from "./effect-card";
import { SectionHead } from "./section-head";

const PARAM = "fx";

/** Three effects per kind. The rest are on /effects, one link away. */
export function EffectsGrid() {
  const [id, setId] = useState<CategoryId>("bursts");
  const [grid, gridHeight] = useHeight<HTMLDivElement>();
  const category = getCategory(id);

  // The tab lives in the URL, so a shared link opens it. Read after mount,
  // not through useSearchParams, which would need a Suspense boundary and
  // leave the grid out of the prerendered page.
  useEffect(() => {
    setId(getCategory(new URLSearchParams(window.location.search).get(PARAM)).id);
  }, []);

  const pick = (next: CategoryId) => {
    setId(next);
    const url = new URL(window.location.href);
    if (next === CATEGORIES[0]?.id) url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, next);
    window.history.replaceState(window.history.state, "", url);
  };

  return (
    <section id="effects" className="flex scroll-mt-20 flex-col gap-10">
      <SectionHead eyebrow="The effects" title="Little effects, all live.">
        Every card runs the real library. Watch one, then try it yourself.
      </SectionHead>
      <div className="flex flex-col items-center gap-4">
        <fieldset
          aria-label="Kind of effect"
          className="flex gap-1 rounded-full bg-surface p-1 ring-1 ring-stroke"
        >
          {CATEGORIES.map((c) => (
            <Choice
              key={c.id}
              group="effects-kind"
              selected={c.id === id}
              onSelect={() => pick(c.id)}
              // Three tabs with marks do not fit a 360 px phone, so the
              // marks show from sm.
              className="max-sm:pl-3.5"
            >
              <Mark name={c.mark} className="size-7 shrink-0 max-sm:hidden" />
              {c.label}
              <span className="font-mono text-tiny text-ink-muted">{c.items.length}</span>
            </Choice>
          ))}
        </fieldset>
        {/* A fade, not torph: torph keeps its text on one row, and the
            line must wrap on a phone. */}
        <motion.p
          key={id}
          initial={{ opacity: 0, filter: "blur(4px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.25 }}
          className="text-center text-small text-ink-secondary"
        >
          {category.line}
        </motion.p>
      </div>
      {/* The frame tweens to the new tab's height, so the page below glides
          instead of jumping. */}
      <motion.div
        animate={{ height: gridHeight }}
        initial={false}
        transition={{ type: "spring", bounce: 0, duration: 0.35 }}
        className="-m-2 overflow-hidden"
      >
        {/* The padding sits inside the measured element, so the height the
            frame tweens to includes it and the card edges and shadows are
            not cut. */}
        <div ref={grid} className="p-2">
          {/* Keyed by tab, so a switch mounts fresh cards that stagger in.
              Centered wrapping rows, so the third card sits in the middle
              when two share a row. */}
          <Stagger
            key={id}
            play="view"
            gap={0.05}
            className="flex flex-wrap justify-center gap-3 sm:gap-4"
          >
            {category.featured.map((item) => (
              <StaggerItem
                key={item.name}
                className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
              >
                <EffectCard item={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </motion.div>
      <div className="flex justify-center">
        <ButtonLink href={`/effects?kind=${category.id}`} variant="soft">
          See all {category.items.length} {category.label.toLowerCase()}
          <ArrowRightIcon weight="bold" className="size-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </section>
  );
}
