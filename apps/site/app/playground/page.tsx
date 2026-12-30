import type { Metadata } from "next";
import { Suspense } from "react";
import { Playground } from "@/components/playground/playground";
import { PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Playground",
  description: "Pick an effect and a trigger, tune every option, and copy the code.",
};

function PadSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="h-[clamp(7rem,22svh,10rem)] animate-pulse lg:h-[min(70svh,36rem)] rounded-[2rem] bg-surface" />
      <div className="h-[36rem] animate-pulse rounded-[2rem] bg-surface" />
    </div>
  );
}

export default function PlaygroundPage() {
  return (
    <div className={cn(PAGE_WIDTH, "flex flex-col gap-4 pt-6 sm:gap-8 sm:pt-12")}>
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-display font-semibold text-ink">Playground</h1>
        <p className="max-w-xl text-pretty text-body sm:text-lead text-ink-secondary">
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
