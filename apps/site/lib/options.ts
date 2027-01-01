import type { BaseConfig, SkipRules } from "poofy";
import type { BubblesOptions } from "poofy/bubbles";
import type { BurstOptions } from "poofy/burst";
import type { ChargeOptions } from "poofy/charge";
import type { CometOptions } from "poofy/comet";
import type { ConfettiOptions } from "poofy/confetti";
import type { EchoOptions } from "poofy/echo";
import type { ChainOptions } from "poofy/followers/chain";
import type { RopeOptions } from "poofy/followers/rope";
import type { SwarmOptions } from "poofy/followers/swarm";
import type { TailOptions } from "poofy/followers/tail";
import type { HeartdustOptions } from "poofy/heartdust";
import type { HeartsOptions } from "poofy/hearts";
import type { InkOptions } from "poofy/ink";
import type { PoofOptions } from "poofy/poof";
import type { PopOptions } from "poofy/pop";
import type { PrismOptions } from "poofy/prism";
import type { RippleOptions } from "poofy/ripple";
import type { SparkleOptions } from "poofy/sparkle";
import type { SprinklesOptions } from "poofy/sprinkles";
import type { StardustOptions } from "poofy/stardust";
import type { TrailOptions } from "poofy/trail";
import type { WakeOptions } from "poofy/wake";
import type { EffectName } from "./effects";
import type { FollowerName } from "./followers";

/**
 * One line per option, per effect. Each map `satisfies` the effect's own
 * options type, so a renamed or new option is a type error here.
 */
const confetti = {
  count: "How many pixels.",
  colors: "CSS colors, used in turn. var(--x) and currentColor work.",
  sizes: "Pixel sizes in CSS px, used in turn.",
  minDistance: "Shortest distance a pixel travels, in CSS px.",
  maxDistance: "Longest distance a pixel travels, in CSS px.",
  duration: "Life of the first pixel, in ms.",
  stagger: "Extra ms of life for each later pixel.",
  fall: "How far a pixel drops at the end, in CSS px.",
  jitter: "Random turn added to each pixel’s angle, in radians.",
} satisfies Record<keyof ConfettiOptions, string>;

const ripple = {
  color: "CSS color. Default currentColor, the text color where the event happened.",
  radius: "Radius each ring reaches, in CSS px.",
  width: "Ring stroke width at the start, in CSS px. It thins as the ring grows.",
  duration: "Life of one ring, in ms.",
  rings: "Number of rings.",
  gap: "ms between rings.",
  opacity: "Opacity at the start.",
} satisfies Record<keyof RippleOptions, string>;

const sparkle = {
  count: "How many stars.",
  colors: "CSS colors, used in turn.",
  size: "Star size at its peak, in CSS px.",
  minDistance: "Shortest distance a star travels, in CSS px.",
  maxDistance: "Longest distance a star travels, in CSS px.",
  duration: "Life of a star, in ms.",
} satisfies Record<keyof SparkleOptions, string>;

const pop = {
  text: "The text that pops up.",
  color: "CSS color. Default currentColor.",
  font: "A canvas font string. Canvas cannot read CSS variables here.",
  rise: "How far the text rises, in CSS px.",
  duration: "Life of the text, in ms.",
} satisfies Record<keyof PopOptions, string>;

const trail = {
  color: "CSS color. Default currentColor.",
  width: "Stroke width at the head, in CSS px. The tail thins to nothing.",
  life: "ms a point stays visible.",
  opacity: "Opacity at the head.",
} satisfies Record<keyof TrailOptions, string>;

const charge = {
  color: "CSS color. Default currentColor.",
  radius: "Ring radius, in CSS px.",
  width: "Ring stroke width, in CSS px.",
  track: "Opacity of the empty track under the ring.",
  count: "Particles thrown on a full release. A shorter hold throws fewer.",
  release: "Length of the release, in ms.",
} satisfies Record<keyof ChargeOptions, string>;

const poof = {
  color: "CSS color. Default currentColor.",
  count: "How many puffs make the cloud.",
  size: "Puff radius at its largest, in CSS px.",
  spread: "How far the puffs spread from the pointer, in CSS px.",
  rise: "How far the cloud drifts up as it fades, in CSS px.",
  duration: "Life of the cloud, in ms.",
  opacity: "Opacity of the cloud at the start.",
} satisfies Record<keyof PoofOptions, string>;

const burst = {
  color: "CSS color. Default currentColor.",
  count: "How many lines.",
  radius: "Distance the lines reach, in CSS px.",
  gap: "Space left clear around the pointer, in CSS px.",
  width: "Line width, in CSS px.",
  duration: "Life of the burst, in ms.",
} satisfies Record<keyof BurstOptions, string>;

const hearts = {
  count: "How many hearts.",
  colors: "CSS colors, used in turn.",
  size: "Heart width, in CSS px.",
  rise: "How far the hearts float up, in CSS px.",
  spread: "How far apart the hearts drift sideways, in CSS px.",
  duration: "Life of one heart, in ms.",
} satisfies Record<keyof HeartsOptions, string>;

const bubbles = {
  color: "CSS color. Default currentColor.",
  size: "Largest bubble radius, in CSS px.",
  every: "CSS px the pointer travels between two bubbles.",
  rise: "How far a bubble floats up, in CSS px.",
  life: "ms a bubble lives, ending in a pop.",
  opacity: "Ring opacity.",
} satisfies Record<keyof BubblesOptions, string>;

const comet = {
  color: "CSS color. Default currentColor.",
  width: "Tail width at the head, in CSS px. The tail thins to nothing.",
  life: "ms a point of the tail stays visible.",
  glow: "Radius of the glow around the head, in CSS px.",
  opacity: "Opacity of the head.",
} satisfies Record<keyof CometOptions, string>;

const ink = {
  color: "CSS color. Default currentColor.",
  width: "Stroke width of a slow move, in CSS px. A fast move thins to a fifth of it.",
  life: "ms the ink takes to dry away.",
  opacity: "Ink opacity.",
} satisfies Record<keyof InkOptions, string>;

const stardust = {
  color: "CSS color. Default currentColor.",
  size: "Largest star radius, in CSS px.",
  every: "CSS px the pointer travels between two stars.",
  life: "ms a star lives, on average.",
  opacity: "Star opacity at its brightest.",
} satisfies Record<keyof StardustOptions, string>;

const heartdust = {
  colors: "CSS colors, used in turn.",
  size: "Heart width, in CSS px.",
  every: "CSS px the pointer travels between two hearts.",
  rise: "How far a heart floats up, in CSS px.",
  sway: "How far a heart sways sideways, in CSS px.",
  life: "ms a heart lives.",
} satisfies Record<keyof HeartdustOptions, string>;

const sprinkles = {
  colors: "CSS colors, used in turn.",
  size: "Width of a bit, in CSS px. Its length is one and a half times that.",
  every: "CSS px the pointer travels between two bits.",
  gravity: "Pull down on each bit, in CSS px per frame squared.",
  life: "ms a bit lives, on average.",
} satisfies Record<keyof SprinklesOptions, string>;

const echo = {
  color: "CSS color. Default currentColor.",
  every: "ms between two copies.",
  life: "ms a copy stays visible.",
  size: "Copy size, where 1 is a 22 px tall pointer.",
  opacity: "Opacity of the newest copy.",
} satisfies Record<keyof EchoOptions, string>;

const wake = {
  color: "CSS color. Default currentColor.",
  every: "CSS px the pointer travels between two rings.",
  size: "Ring radius at its widest, in CSS px.",
  offset: "How far a ring sits to the side of the path, in CSS px.",
  life: "ms a ring lives.",
  opacity: "Ring opacity at the start.",
} satisfies Record<keyof WakeOptions, string>;

const prism = {
  width: "Stroke width of a fast move, in CSS px. A slow move draws a quarter of it.",
  life: "ms a point stays visible.",
  spin: "Degrees the hue turns from one point to the next.",
  saturation: "Saturation of every hue, 0 to 100.",
  lightness: "Lightness of every hue, 0 to 100.",
} satisfies Record<keyof PrismOptions, string>;

export const OPTION_DOCS: Record<EffectName, Record<string, string>> = {
  confetti,
  ripple,
  sparkle,
  pop,
  trail,
  charge,
  poof,
  burst,
  hearts,
  bubbles,
  comet,
  ink,
  stardust,
  heartdust,
  sprinkles,
  echo,
  wake,
  prism,
};

const chain = {
  color: "CSS color. Default currentColor.",
  count: "Number of dots.",
  size: "Radius of the head dot, in CSS px. The tail shrinks to a third of it.",
  stiffness: "How hard each dot pulls toward the one ahead, 0 to 1.",
  damping: "Share of velocity a dot keeps each frame, 0 to 1. Higher swings more.",
  opacity: "Opacity of the head dot. The tail fades.",
} satisfies Record<keyof ChainOptions, string>;

const swarm = {
  colors: "CSS colors, used in turn.",
  count: "Number of dots.",
  size: "Radius of a dot at rest, in CSS px. It stretches with speed.",
  radius: "Mean orbit radius around the pointer, in CSS px.",
  stiffness: "How hard each dot pulls toward its place in orbit, 0 to 1.",
  damping: "Share of velocity a dot keeps each frame, 0 to 1. Higher swings more.",
} satisfies Record<keyof SwarmOptions, string>;

const rope = {
  color: "CSS color. Default currentColor.",
  links: "Number of links.",
  link: "Length of one link, in CSS px.",
  gravity: "Pull down on the rope, in CSS px per frame squared.",
  bead: "Radius of the bead at the end, in CSS px.",
  width: "Stroke width of the string, in CSS px.",
  opacity: "Opacity of the string and the bead.",
} satisfies Record<keyof RopeOptions, string>;

const tail = {
  color: "CSS color. Default currentColor.",
  joints: "Number of joints. More makes a longer, smoother tail.",
  width: "Width at the pointer, in CSS px. The tail thins to a point.",
  stiffness: "How hard each joint pulls toward the one ahead, 0 to 1.",
  damping: "Share of velocity a joint keeps each frame, 0 to 1. Higher swings more.",
  opacity: "Opacity of the tail.",
} satisfies Record<keyof TailOptions, string>;

export const FOLLOWER_OPTION_DOCS: Record<FollowerName, Record<string, string>> = {
  chain,
  swarm,
  rope,
  tail,
};

export const CONFIG_DOCS = {
  on: "One trigger or a list of triggers. Required.",
  target: "An element, a CSS selector for delegation, or window. Default window.",
  pointerTypes: 'Which pointers count: "mouse", "pen", "touch". Default all.',
  filter: "A function that gets the event. Return false to skip it.",
  skip: "Turns the default skips on or off, one by one. All are on.",
  limit: "The most live cost this binding may hold. Its oldest effects go first.",
} satisfies Record<keyof BaseConfig, string>;

export const SKIP_DOCS = {
  modifiers: "Ctrl, meta or alt is down, so the click opens a new tab or a menu.",
  defaultPrevented: "An earlier handler called preventDefault.",
  selection: "The page has a text selection, for example after a double click.",
  reducedMotion: "The reader asked the system for reduced motion.",
  forcedColors: "Forced colors (high contrast) is on.",
} satisfies Record<keyof SkipRules, string>;
