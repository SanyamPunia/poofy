import type { Metadata } from "next";
import { Mark } from "@/components/site/marks";
import { ButtonLink } from "@/components/ui/button";
import { PAGE_WIDTH } from "@/lib/constants";
import { getEffect } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  const pop = getEffect("pop");
  return (
    <div
      className={cn(
        PAGE_WIDTH,
        "flex min-h-[70svh] flex-col items-center justify-center gap-6 py-16 text-center",
      )}
    >
      <Mark name="pop" className={cn("size-24", HUE[pop.hue].text)} />
      <div className="flex flex-col gap-3">
        <p className="font-mono text-small text-ink-muted">404</p>
        <h1 className="font-display text-display font-semibold text-balance text-ink">
          This page went poof.
        </h1>
        <p className="mx-auto max-w-md text-lead text-ink-secondary">
          The link may be old, or the page moved.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href="/" variant="primary" size="lg">
          Back home
        </ButtonLink>
        <ButtonLink href="/docs" size="lg">
          Read the docs
        </ButtonLink>
      </div>
    </div>
  );
}
