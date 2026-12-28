import type { Trigger } from "poofy";

export interface TriggerEntry {
  name: Trigger;
  kind: "point" | "gesture";
  blurb: string;
}

/**
 * Every trigger the library has. `satisfies` against the `Trigger` union
 * makes a missing or misspelled trigger a type error.
 */
const TABLE = {
  click: {
    kind: "point",
    blurb: "A single click. A double click fires it once, not twice.",
  },
  dblclick: { kind: "point", blurb: "The native double click." },
  rightclick: {
    kind: "point",
    blurb: "A right click, ctrl+click on a Mac, or a long press on touch.",
  },
  down: { kind: "point", blurb: "The moment a button or finger goes down." },
  up: { kind: "point", blurb: "The moment it comes back up." },
  enter: { kind: "point", blurb: "The pointer arrives over the target." },
  leave: { kind: "point", blurb: "The pointer goes away from the target." },
  move: { kind: "gesture", blurb: "Plays while the pointer moves, ends when it rests." },
  drag: {
    kind: "gesture",
    blurb: "Press and move. Starts after a few pixels, follows outside the target.",
  },
  hold: {
    kind: "gesture",
    blurb: "Press and keep still. Reports progress up to one second.",
  },
  wheel: { kind: "gesture", blurb: "Plays while the wheel or trackpad scrolls." },
} satisfies Record<Trigger, Omit<TriggerEntry, "name">>;

export const TRIGGERS: readonly TriggerEntry[] = (Object.keys(TABLE) as Trigger[]).map(
  (name) => ({
    name,
    ...TABLE[name],
  }),
);

export function isTrigger(value: string | null | undefined): value is Trigger {
  return value != null && value in TABLE;
}
