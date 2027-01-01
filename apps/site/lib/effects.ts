import type { Effect, Trigger } from "poofy";
import { bubbles } from "poofy/bubbles";
import { burst } from "poofy/burst";
import { charge } from "poofy/charge";
import { comet } from "poofy/comet";
import { confetti } from "poofy/confetti";
import { echo } from "poofy/echo";
import { heartdust } from "poofy/heartdust";
import { hearts } from "poofy/hearts";
import { ink } from "poofy/ink";
import { poof } from "poofy/poof";
import { pop } from "poofy/pop";
import { prism } from "poofy/prism";
import { ripple } from "poofy/ripple";
import { sparkle } from "poofy/sparkle";
import { sprinkles } from "poofy/sprinkles";
import { stardust } from "poofy/stardust";
import { trail } from "poofy/trail";
import { wake } from "poofy/wake";

export type EffectName =
  | "confetti"
  | "ripple"
  | "sparkle"
  | "pop"
  | "trail"
  | "charge"
  | "poof"
  | "burst"
  | "hearts"
  | "bubbles"
  | "comet"
  | "ink"
  | "stardust"
  | "heartdust"
  | "sprinkles"
  | "echo"
  | "wake"
  | "prism";
export type Hue =
  | "pink"
  | "sky"
  | "amber"
  | "mint"
  | "lilac"
  | "coral"
  | "smoke"
  | "lime"
  | "rose"
  | "teal"
  | "gold"
  | "slate"
  | "butter";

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
 * The effects, in the order the site shows them. The effect objects are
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
  {
    name: "poof",
    effect: poof,
    blurb: "A soft puff of smoke that billows out and fades.",
    trigger: "click",
    hue: "smoke",
    hint: "Click anywhere",
  },
  {
    name: "burst",
    effect: burst,
    blurb: "Short lines that shoot out from the pointer and vanish.",
    trigger: "down",
    hue: "lime",
    hint: "Press anywhere",
  },
  {
    name: "hearts",
    effect: hearts,
    blurb: "A few small hearts that float up and drift apart.",
    trigger: "click",
    hue: "rose",
    hint: "Click anywhere",
  },
  {
    name: "bubbles",
    effect: bubbles,
    blurb: "Little rings that rise as the pointer moves, then pop.",
    trigger: "move",
    hue: "teal",
    hint: "Move around",
  },
  {
    name: "comet",
    effect: comet,
    blurb:
      "A glowing head with a soft tail. The tail shrinks into the head when you stop.",
    trigger: "move",
    hue: "gold",
    hint: "Move around",
  },
  {
    name: "ink",
    effect: ink,
    blurb:
      "A brush stroke. Slow moves lay down thick ink, fast ones thin it, then it dries.",
    trigger: "drag",
    hue: "slate",
    hint: "Drag around",
  },
  {
    name: "stardust",
    effect: stardust,
    blurb: "Tiny stars shed along the path. They twinkle, sink a little and go out.",
    trigger: "move",
    hue: "butter",
    hint: "Move around",
  },
  {
    name: "heartdust",
    effect: heartdust,
    blurb: "Hearts dropped every few steps. They pop in, float up and sway.",
    trigger: "move",
    hue: "rose",
    hint: "Move around",
  },
  {
    name: "sprinkles",
    effect: sprinkles,
    blurb: "Little bits thrown off the path. They flip and tumble as they fall.",
    trigger: "move",
    hue: "pink",
    hint: "Move around",
  },
  {
    name: "echo",
    effect: echo,
    blurb: "Faded copies of the pointer left behind. At rest they close up into it.",
    trigger: "move",
    hue: "sky",
    hint: "Move around",
  },
  {
    name: "wake",
    effect: wake,
    blurb: "Small rings dropped left and right of the path, like steps in water.",
    trigger: "move",
    hue: "teal",
    hint: "Move around",
  },
  {
    name: "prism",
    effect: prism,
    blurb: "A ribbon whose hue runs along its length. It widens as you speed up.",
    trigger: "move",
    hue: "lilac",
    hint: "Move around",
  },
];

/** The six the landing shows first. The rest wait behind "Show more". */
export const FEATURED: readonly EffectEntry[] = EFFECTS.slice(0, 6);
export const MORE: readonly EffectEntry[] = EFFECTS.slice(6);

export function getEffect(name: string | null | undefined): EffectEntry {
  return EFFECTS.find((e) => e.name === name) ?? (EFFECTS[0] as EffectEntry);
}
