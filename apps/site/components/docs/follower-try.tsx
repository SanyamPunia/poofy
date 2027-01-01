"use client";

import { usePoofy } from "@poofy/react";
import { type FollowerName, getFollower } from "@/lib/followers";
import { HUE } from "@/lib/hue";
import { cueOf } from "@/lib/triggers";
import { cn } from "@/lib/utils";

/** A wide pad under a follower's docs. The follower lives while the pointer is over it. */
export function FollowerTry({ name }: { name: FollowerName }) {
  // Looked up here, not passed in: a follower holds functions, which cannot
  // cross from a server component.
  const entry = getFollower(name);
  const ref = usePoofy<object, HTMLDivElement>(entry.effect, { on: "follow" });
  return (
    <div
      ref={ref}
      data-fx-pad=""
      className={cn(
        "paper flex h-40 select-none items-center justify-center rounded-2xl bg-raised ring-1 ring-stroke transition-all duration-200 hover:ring-stroke-strong [&_*]:pointer-events-none",
        HUE[entry.hue].text,
      )}
    >
      <span className="font-display text-tiny font-medium text-ink-muted">
        {cueOf("follow")}
      </span>
    </div>
  );
}
