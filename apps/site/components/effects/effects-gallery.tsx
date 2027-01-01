"use client";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Mark } from "@/components/site/marks";
import { Button } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import {
  CATEGORIES,
  type CategoryId,
  type CategoryItem,
  resolveItem,
} from "@/lib/categories";
import { EffectTile } from "./effect-tile";

const PARAM = "kind";

type Filter = "all" | CategoryId;

const ALL_ITEMS: readonly CategoryItem[] = CATEGORIES.flatMap((c) => c.items);

const FILTERS: readonly {
  id: Filter;
  label: string;
  mark: CategoryItem["name"];
  items: readonly CategoryItem[];
}[] = [
  { id: "all", label: "All", mark: "confetti", items: ALL_ITEMS },
  ...CATEGORIES.map((c) => ({ id: c.id, label: c.label, mark: c.mark, items: c.items })),
];

function readFilter(value: string | null): Filter {
  return FILTERS.find((f) => f.id === value)?.id ?? "all";
}

function matches(item: CategoryItem, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return item.name.includes(q) || resolveItem(item).blurb.toLowerCase().includes(q);
}

/** Every effect and follower, filtered by kind and by a search. */
export function EffectsGallery() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  // Read after mount, as the landing tabs do, so the grid stays in the
  // prerendered page without a Suspense boundary.
  useEffect(() => {
    setFilter(readFilter(new URLSearchParams(window.location.search).get(PARAM)));
  }, []);

  const pick = (next: Filter) => {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, next);
    window.history.replaceState(window.history.state, "", url);
  };

  const source = FILTERS.find((f) => f.id === filter)?.items ?? ALL_ITEMS;
  const q = query.trim();
  const shown = source.filter((item) => matches(item, q)).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <fieldset
          aria-label="Kind of effect"
          className="flex w-full min-w-0 flex-wrap gap-1 md:w-auto"
        >
          {FILTERS.map((f) => (
            <Choice
              key={f.id}
              group="gallery-kind"
              selected={f.id === filter}
              onSelect={() => pick(f.id)}
              className="max-sm:pl-3.5"
            >
              <Mark name={f.mark} className="size-7 shrink-0 max-sm:hidden" />
              {f.label}
              {/* Four pills with counts do not fit a phone row, so counts show from sm. */}
              <span className="font-mono text-tiny text-ink-muted max-sm:hidden">
                {f.items.length}
              </span>
            </Choice>
          ))}
        </fieldset>
        <label className="relative flex items-center md:w-64">
          <span className="sr-only">Search effects</span>
          <MagnifyingGlassIcon
            className="pointer-events-none absolute left-3.5 size-4 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search effects"
            className="focus-ring h-10 w-full rounded-full bg-raised pr-4 pl-10 text-body text-ink ring-1 ring-stroke transition-all duration-200 placeholder:text-body placeholder:text-ink-muted sm:text-small sm:placeholder:text-small"
          />
        </label>
      </div>
      {shown === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-surface px-6 py-16 text-center ring-1 ring-stroke">
          <p className="text-body text-ink-secondary">No effect matches “{q}”.</p>
          <Button size="sm" onClick={() => setQuery("")}>
            <XIcon weight="bold" className="size-3.5" aria-hidden="true" />
            Clear search
          </Button>
        </div>
      ) : null}
      {/* Keyed by kind only. The search hides tiles and never unmounts them,
          so a tile that comes back keeps its binding and does not stagger in
          again. */}
      <Stagger
        key={filter}
        play="mount"
        gap={0.03}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {source.map((item) => (
          <StaggerItem
            key={`${item.kind}-${item.name}`}
            className={matches(item, q) ? undefined : "hidden"}
          >
            <EffectTile item={item} />
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}
