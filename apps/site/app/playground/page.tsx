import type { Metadata } from "next";
import { Suspense } from "react";
import { Playground } from "@/components/playground/playground";
import { PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Playground",
  description: "Pick an effect and a trigger, tune every option, and copy the code.",
  alternates: { canonical: "/playground" },
};

// Stands in for the playground until the client reads the link. The pad
// copies the real pad's wrapper and sizes, so nothing moves when it swaps in.
// The panel heights are the default panel (confetti on click) measured at 390,
// 768 and 1440 px. Its pills wrap, so between those widths the real panel
// differs by up to about 100 px, all below the fold.
function PadSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="-mx-5 self-start px-5 pt-2 pb-3 sm:-mx-8 sm:px-8 lg:mx-0 lg:p-0">
        <div className="h-40 animate-pulse rounded-3xl bg-surface lg:h-[min(70svh,36rem)] lg:rounded-[2rem]" />
      </div>
      <div className="h-[1595px] animate-pulse rounded-[2rem] bg-surface sm:h-[1321px] lg:h-[1499px]" />
    </div>
  );
}

export default function PlaygroundPage() {
  return (
    <div className={cn(PAGE_WIDTH, "flex flex-col gap-8 pt-12")}>
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-display font-semibold text-ink">Playground</h1>
        <p className="max-w-xl text-lead text-ink-secondary">
          Pick an effect and a trigger, tune it, then copy the code. The link keeps your
          settings, so you can share it.
        </p>
      </header>
      {/* useSearchParams needs a Suspense boundary on a prerendered page. */}
      <Suspense fallback={<PadSkeleton />}>
        <Playground />
      </Suspense>
    </div>
  );
}
