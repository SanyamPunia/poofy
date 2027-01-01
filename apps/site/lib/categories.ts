import type { Effect, Trigger } from "poofy";
import { EFFECTS, type EffectName, getEffect, type Hue } from "./effects";
import { FOLLOWERS, type FollowerName, getFollower } from "./followers";

export type CategoryId = "bursts" | "streams" | "followers";

/** One card in a category: an effect from `EFFECTS` or a follower from `FOLLOWERS`. */
export type CategoryItem =
  { kind: "effect"; name: EffectName } | { kind: "follower"; name: FollowerName };

export interface Category {
  id: CategoryId;
  label: string;
  /** The mark the tab shows. */
  mark: EffectName | FollowerName;
  /** One line under the tabs about what the kind does. */
  line: string;
  items: readonly CategoryItem[];
  /** The three the landing shows. The rest are on /effects. */
  featured: readonly CategoryItem[];
}

const byKind = (kind: "burst" | "stream"): CategoryItem[] =>
  EFFECTS.filter((e) => e.effect.kind === kind).map((e) => ({
    kind: "effect",
    name: e.name,
  }));

const pick = (items: readonly CategoryItem[], names: readonly string[]) =>
  items.filter((i) => names.includes(i.name));

/**
 * The landing sorts the cards by the library's own kinds, so a new effect
 * lands in its tab from its `kind` alone.
 */
export const CATEGORIES: readonly Category[] = [
  {
    id: "bursts",
    label: "Bursts",
    mark: "burst",
    line: "A click or a press plays one, and it fades on its own.",
    items: byKind("burst"),
    featured: pick(byKind("burst"), ["confetti", "ripple", "sparkle"]),
  },
  {
    id: "streams",
    label: "Streams",
    mark: "trail",
    line: "They draw while you move, drag or hold, and stop when you do.",
    items: byKind("stream"),
    featured: pick(byKind("stream"), ["trail", "bubbles", "comet"]),
  },
  {
    id: "followers",
    label: "Followers",
    mark: "chain",
    line: "They stay with the pointer while it is over the target, and leave with it.",
    items: FOLLOWERS.map((f) => ({ kind: "follower", name: f.name })),
    featured: FOLLOWERS.filter((f) => ["chain", "swarm", "tail"].includes(f.name)).map(
      (f) => ({ kind: "follower", name: f.name }),
    ),
  },
];

export function getCategory(id: string | null | undefined): Category {
  return CATEGORIES.find((c) => c.id === id) ?? (CATEGORIES[0] as Category);
}

/** What a card or tile needs about one item, from either registry. */
export interface ItemData {
  // biome-ignore lint/suspicious/noExplicitAny: each entry holds a differently typed effect
  effect: Effect<any>;
  trigger: Trigger;
  hue: Hue;
  hint: string;
  blurb: string;
  href: string;
  link: string;
}

/**
 * Effects link to the playground. Followers link to their docs, since the
 * playground pairs effects only.
 */
export function resolveItem(item: CategoryItem): ItemData {
  if (item.kind === "follower") {
    const f = getFollower(item.name);
    return {
      effect: f.effect,
      trigger: "follow",
      hue: f.hue,
      hint: "Move around",
      blurb: f.blurb,
      href: `/docs#follower-${f.name}`,
      link: "Read the docs",
    };
  }
  const e = getEffect(item.name);
  return {
    effect: e.effect,
    trigger: e.trigger,
    hue: e.hue,
    hint: e.hint,
    blurb: e.blurb,
    href: `/playground?effect=${e.name}&on=${e.trigger}`,
    link: "Tune it",
  };
}
