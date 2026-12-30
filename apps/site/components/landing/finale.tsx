"use client";

import { BookOpenIcon, SlidersHorizontalIcon } from "@phosphor-icons/react";
import { usePoofy } from "@poofy/react";
import { sparkle } from "poofy/sparkle";
import { Mark } from "@/components/site/marks";
import { ButtonLink } from "@/components/ui/button";

/** The closing card. It sparkles where you click it. */
export function Finale() {
  const ref = usePoofy<typeof sparkle.defaults, HTMLDivElement>(sparkle, {
    on: "click",
    options: { count: 8 },
  });
  return (
    <div
      ref={ref}
      data-fx-pad=""
      className="relative flex flex-col items-center gap-5 overflow-hidden rounded-[2rem] bg-inverse px-3 py-20 text-center sm:gap-6 sm:rounded-[2.5rem] sm:px-6 sm:py-16"
    >
      <Mark
        name="sparkle"
        className="absolute top-5 left-[8%] size-10 rotate-12 sm:top-8 sm:size-14"
      />
      <Mark
        name="confetti"
        className="absolute right-[8%] bottom-5 size-10 -rotate-12 sm:bottom-8 sm:size-14"
      />
      <h2 className="max-w-lg text-balance font-display text-display font-semibold text-on-inverse">
        Go make something sparkle.
      </h2>
      <p className="max-w-md text-balance text-body sm:text-lead text-on-inverse/70">
        Two lines to start. Every option is there when you want it.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <ButtonLink
          href="/playground"
          size="lg"
          className="whitespace-nowrap bg-bg text-ink hover:bg-surface max-sm:px-4 max-sm:text-small"
        >
          <SlidersHorizontalIcon weight="bold" className="size-5" />
          Open the playground
        </ButtonLink>
        <ButtonLink
          href="/docs"
          size="lg"
          variant="ghost"
          className="whitespace-nowrap text-on-inverse/80 hover:bg-on-inverse/10 hover:text-on-inverse"
        >
          <BookOpenIcon weight="fill" className="size-5" />
          Read the docs
        </ButtonLink>
      </div>
    </div>
  );
}
