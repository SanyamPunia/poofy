import type { Effect } from "poofy";
import { chain } from "poofy/followers/chain";
import { rope } from "poofy/followers/rope";
import { swarm } from "poofy/followers/swarm";
import { tail } from "poofy/followers/tail";
import type { Hue } from "./effects";

export type FollowerName = "chain" | "swarm" | "rope" | "tail";

export interface FollowerEntry {
  name: FollowerName;
  // The options type differs per follower. The docs read them generically.
  // biome-ignore lint/suspicious/noExplicitAny: each entry holds a differently typed follower
  effect: Effect<any>;
  blurb: string;
  hue: Hue;
}

/**
 * Followers stay with the pointer while it is over the target and run only on
 * `follow`. They are kept apart from `EFFECTS`, which play and fade.
 */
export const FOLLOWERS: readonly FollowerEntry[] = [
  {
    name: "chain",
    effect: chain,
    blurb:
      "Dots on springs. Each one chases the one ahead, so the line lags, swings and coils when you stop.",
    hue: "sky",
  },
  {
    name: "swarm",
    effect: swarm,
    blurb:
      "A few dots that orbit the pointer and catch up late. They stretch when they move fast.",
    hue: "amber",
  },
  {
    name: "rope",
    effect: rope,
    blurb:
      "A short string hangs from the pointer with a bead at the end. It swings on turns and hangs straight at rest.",
    hue: "coral",
  },
  {
    name: "tail",
    effect: tail,
    blurb:
      "A tapered tail on springs. It lags behind the pointer, swings on turns and curls up when you stop.",
    hue: "lime",
  },
];

export function getFollower(name: FollowerName): FollowerEntry {
  return FOLLOWERS.find((f) => f.name === name) ?? (FOLLOWERS[0] as FollowerEntry);
}
