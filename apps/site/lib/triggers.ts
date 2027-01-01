import type { Trigger } from "poofy";

export interface TriggerEntry {
  name: Trigger;
  kind: "point" | "gesture";
  blurb: string;
  /** What a demo pad tells the reader to do. */
  cue: string;
}

/**
 * Every trigger the library has. `satisfies` against the `Trigger` union
 * makes a missing or misspelled trigger a type error.
 */
const TABLE = {
  click: {
    kind: "point",
    blurb: "A single click. Fast repeat clicks fire it only once.",
    cue: "Click here",
  },
  dblclick: {
    kind: "point",
    blurb: "The native double click.",
    cue: "Double-click here",
  },
  rightclick: {
    kind: "point",
    blurb: "A right click, ctrl+click on a Mac, or a long press on touch.",
    cue: "Right-click here",
  },
  down: {
    kind: "point",
    blurb: "The moment a button or finger goes down.",
    cue: "Press here",
  },
  up: { kind: "point", blurb: "The moment it comes back up.", cue: "Press and let go" },
  enter: {
    kind: "point",
    blurb: "The pointer arrives over the target.",
    cue: "Move in here",
  },
  leave: {
    kind: "point",
    blurb: "The pointer goes away from the target.",
    cue: "Move in, then out",
  },
  move: {
    kind: "gesture",
    blurb: "Plays while the pointer moves, ends when it rests.",
    cue: "Move around here",
  },
  drag: {
    kind: "gesture",
    blurb: "Press and move. Starts after a few pixels, follows outside the target.",
    cue: "Drag across here",
  },
  hold: {
    kind: "gesture",
    blurb: "Press and keep still. Reports progress up to one second.",
    cue: "Press and hold here",
  },
  wheel: {
    kind: "gesture",
    blurb: "Plays while the wheel or trackpad scrolls.",
    cue: "Scroll over here",
  },
  follow: {
    kind: "gesture",
    blurb:
      "Lives from the first move over the target until the pointer leaves. For followers and streams. Never on touch.",
    cue: "Move around here",
  },
} satisfies Record<Trigger, Omit<TriggerEntry, "name">>;

export const TRIGGERS: readonly TriggerEntry[] = (Object.keys(TABLE) as Trigger[]).map(
  (name) => ({
    name,
    ...TABLE[name],
  }),
);

/**
 * The triggers an effect can pick. `follow` is left out: bursts do not run
 * on it, and followers have their own section.
 */
export const EFFECT_TRIGGERS: readonly TriggerEntry[] = TRIGGERS.filter(
  (t) => t.name !== "follow",
);

/** What a demo pad tells the reader to do for this trigger. */
export function cueOf(trigger: Trigger): string {
  return TABLE[trigger].cue;
}

/** True for a trigger an effect can pick, so `follow` is false. */
export function isTrigger(value: string | null | undefined): value is Trigger {
  return value != null && value !== "follow" && value in TABLE;
}
