import type { Metadata } from "next";
import { EffectsGallery } from "@/components/effects/effects-gallery";
import { PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Effects",
  description:
    "Every poofy effect and follower, all live. Try one, then tune it in the playground.",
  alternates: { canonical: "/effects" },
};

export default function EffectsPage() {
  return (
    <div className={cn(PAGE_WIDTH, "flex flex-col gap-8 pt-12")}>
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-display font-semibold text-ink">Effects</h1>
        <p className="max-w-xl text-lead text-ink-secondary">
          Every effect and follower, all live. Try one here, then tune it in the
          playground.
        </p>
      </header>
      <EffectsGallery />
    </div>
  );
}
