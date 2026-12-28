import type { Effect, Trigger } from "poofy";
import { charge } from "poofy/charge";
import { confetti } from "poofy/confetti";
import { pop } from "poofy/pop";
import { ripple } from "poofy/ripple";
import { sparkle } from "poofy/sparkle";
import { trail } from "poofy/trail";

export type EffectName = "confetti" | "ripple" | "sparkle" | "pop" | "trail" | "charge";
export type Hue = "pink" | "sky" | "amber" | "mint" | "lilac" | "coral";

export interface EffectEntry {
  name: EffectName;
  // The options type differs per effect. The playground reads them generically.
  // biome-ignore lint/suspicious/noExplicitAny: each entry holds a differently typed effect
  effect: Effect<any>;
  blurb: string;
  /** The trigger the effect reads best on, used as the demo's default. */
  trigger: Trigger;
  hue: Hue;
  /** What the demo card tells the reader to do. */
  hint: string;
}

/**
 * The six effects, in the order the site shows them. The effect objects are
 * the real exports, so defaults and kinds come from the library itself.
 */
export const EFFECTS: readonly EffectEntry[] = [
  {
    name: "confetti",
    effect: confetti,
    blurb: "A handful of tiny pixels that pop out and drift down.",
    trigger: "click",
    hue: "pink",
    hint: "Click anywhere",
  },
  {
    name: "ripple",
    effect: ripple,
    blurb: "Soft rings that spread from the pointer, like a drop in water.",
    trigger: "down",
    hue: "sky",
    hint: "Press anywhere",
  },
  {
    name: "sparkle",
    effect: sparkle,
    blurb: "Little four-point stars that twinkle out and fade.",
    trigger: "click",
    hue: "amber",
    hint: "Click anywhere",
  },
  {
    name: "pop",
    effect: pop,
    blurb: "A word that bounces up and floats away. +1 by default.",
    trigger: "click",
    hue: "mint",
    hint: "Click anywhere",
  },
  {
    name: "trail",
    effect: trail,
    blurb: "A ribbon that follows the pointer and fades behind it.",
    trigger: "move",
    hue: "lilac",
    hint: "Move around",
  },
  {
    name: "charge",
    effect: charge,
    blurb: "A ring that fills while you hold, then lets go.",
    trigger: "hold",
    hue: "coral",
    hint: "Press and hold",
  },
];

export function getEffect(name: string | null | undefined): EffectEntry {
  return EFFECTS.find((e) => e.name === name) ?? (EFFECTS[0] as EffectEntry);
}
