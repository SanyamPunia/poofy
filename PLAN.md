# poofy plan (draft 2, after audit)

The library is `poofy`. The site is served at https://poofy.sanyam.sh.

## 1. What

A small library that plays a visual effect at the pointer when the user
interacts with a mouse, pen or touch screen. The developer picks the effect
and the interaction that triggers it.

```ts
import { poofy } from "poofy";
import { confetti } from "poofy/confetti";

const stop = poofy(confetti, { on: "click", target: button, options: { count: 12 } });
stop(); // removes listeners, ends streams, lets live bursts finish
```

### In scope

- Effects that start at the pointer position because of a pointer event.
- Plain JavaScript core and a React hook.
- Six effects for the first release.

### Out of scope

- Effects with no pointer event: backgrounds, scroll-driven motion, page load
  animations, text animations.
- Replacing the system cursor.
- Vue, Svelte and other wrappers. These come after the first release.
- A container mode that clips effects to an element.
- npm publishing and the shadcn registry. These come in the last phase.
- The final name and the docs site design.

## 2. Why

Current options, from memory. Check them again before release.

| Library | Gap |
|---|---|
| `canvas-confetti` | Confetti only. No triggers, the caller wires events. |
| `party-js` | Few effects, low maintenance. |
| `tsParticles` | Large and complex to configure. |
| `react-rewards` | React only, few effects. |
| Magic UI "cool mode" | Copy-paste component, one effect, React only. |

No library separates "which interaction" from "which effect" and gives a
polished set of both. That separation is the product.

## 3. Goals

1. Any effect works with any trigger. Bursts fit point triggers and streams
   fit gesture triggers (section 5). Other pairs work and warn in development.
2. Size, measured with `size-limit` as "core plus one effect", minified and
   gzipped: at most 6 KB. Each extra effect adds under 1 KB. The budget was
   4 KB until phase 3. It went up so that triggers stay strings (`on: "hold"`)
   and do not need imports.
3. 60 fps with `trail` plus 10 clicks a second, at 4x CPU throttle, DPR 2,
   full viewport. Measured with a Playwright trace.
4. No change to page behaviour: no `preventDefault`, no pointer capture, no
   `touch-action`, no layout shift, passive listeners.
5. Safe to import during SSR. Nothing touches `window` at import time.
6. Respects `prefers-reduced-motion` and `forced-colors` by default, and reacts
   when either setting changes.
7. A new effect needs no change to the core.

## 4. Concepts

| Term | Meaning |
|---|---|
| **Trigger** | A named interaction, for example `click` or `hold`. |
| **Effect** | A definition that draws one visual response. |
| **Instance** | One running copy of an effect. |
| **Binding** | One `poofy(effect, config)` call. |
| **Stage** | The shared canvas overlay that draws every instance. |

### Effect kinds

- **Burst**: one instance per event. It ends by itself.
- **Stream**: one instance per gesture. The core sends it new points while the
  gesture continues and tells it when the gesture ends.

## 5. Triggers

### Point triggers (for bursts)

| Trigger | Source | Point |
|---|---|---|
| `click` | native `click`. Skip `detail === 0` (keyboard) and `detail > 1` (part of a double click) | event position |
| `dblclick` | native `dblclick` | event position |
| `rightclick` | `contextmenu`, only if a `pointerdown` with `button 2`, macOS ctrl+`button 0`, or a touch long-press came before it (600 ms for a mouse, 1500 ms for touch, since a long-press opens the menu late) | that `pointerdown` position |
| `down` | `pointerdown`, `button 0` | event position |
| `up` | `pointerup`, `button 0` | event position |
| `enter` | `pointerenter` on target, or `pointerover` with a `relatedTarget` check for a selector target | entry position |
| `leave` | `pointerleave` on target, or `pointerout` with a `relatedTarget` check | exit position |

### Gesture triggers (for streams)

| Trigger | Starts | Ends | Extra data |
|---|---|---|---|
| `move` | first `pointermove` | 150 ms with no move, or `pointerleave` of target | velocity |
| `drag` | `pointerdown`, then move past 4 px | `pointerup` | velocity |
| `hold` | `pointerdown` held 150 ms without moving 10 px | `pointerup`, or a move past 10 px | progress 0 to 1 |
| `wheel` | `wheel`, passive | 150 ms with no wheel event | direction, delta |

Every gesture also ends on `pointercancel`, `lostpointercapture`, window
`blur` and `visibilitychange`.

`move` and `drag` read `getCoalescedEvents()` where it exists, and the core
inserts points along each segment at a fixed spacing, so fast moves leave no
gaps.

### Shared rules

- A window target maps to `document.documentElement`, because `pointerenter`
  and `pointerleave` do not fire on `window`.
- `click`, `dblclick` and `rightclick` take `pointerType` from the last
  `pointerdown`, because older Safari sends a `MouseEvent` with none.
- Listeners use the bubble phase, so the `defaultPrevented` check sees the
  app's own handlers. While a gesture is live, its end events use the capture
  phase on `window`.

### Default skips

These defaults come from the portfolio burst. Each one can be turned off.

- A ctrl, meta or alt modifier is down (except macOS ctrl for `rightclick`).
- The event has `defaultPrevented`.
- A text selection exists (`getSelection().isCollapsed` is false).
- Reduced motion or forced colors is active.

### Touch notes (documentation, not code)

- The browser sends `pointercancel` when it starts to pan, so `move` and
  `drag` on touch end after a few pixels. The user must set `touch-action` on
  their own element. The library never sets it.
- `enter` fires on touch down and `leave` fires on up or cancel.
- iOS shows a callout after about 500 ms of `hold`. The user can set
  `-webkit-touch-callout: none` on their element.
- iOS Safari does not fire `contextmenu`, so `rightclick` does not fire there.
- During pointer capture (an app's drag, or touch implicit capture), an
  element's `leave` and `move` stop until release.

## 6. Config

```ts
interface BaseConfig {
  on: Trigger | Trigger[];
  target?: Element | string | Window; // string = event delegation, default window
  pointerTypes?: ("mouse" | "pen" | "touch")[]; // default all
  filter?: (event: Event) => boolean; // return false to skip
  skip?: Partial<SkipRules>;          // turn default skips on or off, for example { reducedMotion: false }
  limit?: number;                     // most live cost for this binding, oldest go first
}

function poofy<O>(effect: Effect<O>, config: BaseConfig & { options?: Partial<O> }): Stop;
```

- Effect options sit under `options`, so they are typed per effect and cannot
  collide with config names. `options: { cout: 12 }` is a type error.
- The core exports `CONTROLS`, a selector for links, buttons, inputs and menu
  items, for use in `filter`:
  `filter: (e) => !(e.target as Element).closest(CONTROLS)`.

## 7. Architecture

### Package

One workspace package for the library and one for React:

```
packages/poofy        poofy and poofy/<effect>
  src/core/             stage, scheduler, triggers, types
  src/effects/<name>.ts one file per effect
packages/react          @poofy/react
apps/playground         Vite app for manual tests, demos and browser tests
```

- `packages/poofy` has one `exports` map: `.` and `./<effect>` per effect.
- tsup builds with `splitting: true`, so every effect imports one shared core
  chunk and the core is never duplicated.
- Each trigger is its own module, loaded by a lookup table. A binding imports
  only the triggers in its `on` value. This is checked against the size budget
  in phase 1, and the table moves to explicit imports if it fails.

### Effect contract

```ts
interface Effect<O> {
  name: string;
  kind: "burst" | "stream";
  defaults: O;
  cost: number; // rough draw cost, for example particle count
  create(point: TriggerPoint, options: O, env: Env): Instance;
}

interface Instance {
  update?(point: TriggerPoint): void; // streams: a new point or new progress
  end?(point: TriggerPoint): void;    // streams: gesture ended, for example the release burst of `charge`
  step(dt: number): boolean;          // false when finished
  draw(g: CanvasRenderingContext2D): void;
  bounds(): Rect;                     // area to clear next frame
}

interface Env {
  random(): number;                   // seeded in tests
  color(token: string): string;       // resolves CSS colors, see Colors
  dpr: number;
}
```

`TriggerPoint` carries `x`, `y`, `pointerType`, and `velocity`, `progress`,
`direction` or `delta` where the trigger has them.

An instance owns its state. A ripple is one ring and confetti is an array of
particles. The core does not force a particle model.

### Stage

- One `<canvas>`, `position: fixed`, `inset: 0`, `pointer-events: none`,
  `aria-hidden="true"`.
- Created on the first emission, not on import. Kept on a `Symbol.for` global,
  so two copies of the library (HMR, duplicate installs) share one canvas.
- DPR is capped at 2. A DPR change is detected with a `matchMedia` resolution
  query that is registered again after each change.
- The height comes from `lvh`, which does not change when a mobile URL bar
  shows or hides, so scrolling does not reallocate the canvas. A `resize`
  measures again and reallocates only when the size or DPR changed.
- When no instance is live, the canvas width is set to 0 to release its
  memory. When every binding stops, the size is zeroed before the canvas is
  removed, so the memory is freed at once and not at the next collection.
- Each frame clears only the union of the live instances' `bounds`.

### Top layer

A `<dialog>` or popover in the top layer draws above any `z-index`.

- Where `showPopover` exists, the canvas is a `popover="manual"` element with
  the UA popover styles reset (margin, border, padding, background, overflow).
- On the first emission of each animation frame, if another top-layer element
  is open, the core calls `hidePopover()` then `showPopover()` to move the
  canvas to the top. Later emissions in the same frame skip the check, because
  it queries the whole document.
- Without `showPopover`, the canvas uses `z-index: 2147483647`.

### Scroll

Burst instances move with the document. The stage stores `scrollX` and
`scrollY` at spawn and offsets each instance by the change. Streams stay in
viewport coordinates, because they follow the pointer.

### Scheduler

- One `requestAnimationFrame` loop for all bindings. It stops when no instance
  is live and starts on the next emission.
- `dt` is clamped to 50 ms, so a background tab does not jump.
- A global budget counts `cost`, not instances (default 2000). When the budget
  is full, the core drops the oldest instance of the same binding first, then
  the oldest of any binding.
- Tests use a manual clock in place of `requestAnimationFrame`.

### Listeners

- One listener per event type per target, shared by all bindings on it.
- All listeners are passive.
- Gesture end listeners are added on `window` only while a gesture is live.

### Colors

Canvas cannot read `var(--x)`, and the raw custom property can hold
`color-mix()` or `oklch()`.

- `env.color()` sets `color` on a hidden probe element inside the event target,
  reads the computed `color`, and caches it for that emission. This makes
  scoped themes and `currentColor` work.
  Chromium and Firefox compute no style for a child of `<input>`,
  `<textarea>`, `<video>` or `<audio>`, so the probe retries on each parent
  until one answers. In those two engines a press on an input takes its
  wrapper's color.
- Colors are resolved once per emission, not per stream point, so a stream does
  not force a style recalc on each move.

### Dispose

- `stop()` removes the listeners and ends live streams. Live bursts finish.
- `stop({ immediate: true })` also removes the binding's live instances.
- When the last binding stops and no instance is live, the canvas and the loop
  are removed.

## 8. First six effects

Chosen to test every part of the contract.

| Effect | Kind | Default trigger | Tests |
|---|---|---|---|
| `confetti` | burst | `down`, mouse only, like the portfolio | particles, gravity |
| `ripple` | burst | `down` | one shape, no particles |
| `sparkle` | burst | `click` | rotation, scale, star shapes |
| `pop` | burst | `click` | text drawing ("+1") |
| `trail` | stream | `move` | `update`, coalesced points, fade |
| `charge` | stream | `hold` | `progress`, `end` with a release burst |
| `poof` | burst | `click` | one fill for many shapes, so overlaps do not darken |
| `burst` | burst | `down` | strokes only, one path |
| `hearts` | burst | `click` | staggered starts, overshoot, rotation |
| `bubbles` | stream | `move` | spawns by distance travelled, pop at the end |

### Confetti parity checklist (from `www/components/ui/site-cursor.tsx`)

- [x] 8 pixels, sizes 2 and 3, five colors from CSS tokens
- [x] Even angle spread with a small jitter, 18 to 36 px distance
- [x] Out fast, then a short fall and fade, 420 ms plus 12 ms per pixel
- [x] Skips modifiers, `defaultPrevented`, text selection, reduced motion
- [x] Controls skipped through the `CONTROLS` filter preset
- [x] Live pixel cap, through `limit: 48` on the binding
- [x] The site can replace its own burst with the library and look the same

The portfolio skips the effect under `navigator.webdriver`. That stays a
site choice through `filter`, not a library default.

## 9. React

```tsx
const ref = usePoofy<HTMLButtonElement>(confetti, { on: "click" });
<button ref={ref}>Like</button>

usePoofy(trail, { on: "move", target: window }); // window binding, no ref
```

- One hook, no component. A component adds nothing the hook cannot do.
- The hook binds on mount and stops on unmount.
- It rebinds only when `effect`, `on` or `target` changes. The latest
  `options` and `filter` are kept in a ref and read at spawn time, so inline
  objects and functions do not rebind on each render.
- The build adds `"use client"` with tsup's `banner`, because esbuild removes
  module-level directives. A test checks that the built file starts with it.

## 10. Tooling

- TypeScript strict, ESM only, `.d.ts` emitted. tsup builds.
- Biome for lint and format.
- Development warnings sit behind `process.env.NODE_ENV !== "production"`, so
  they are removed from production bundles.
- **Unit tests**: Vitest browser mode with Playwright, in Chromium, WebKit and
  Firefox. jsdom is not used, because it has no canvas and incomplete
  `PointerEvent` support.
- **Trigger tests**: dispatch real `PointerEvent`s and check what fires, as a
  trigger by engine matrix.
- **Visual tests**: seeded `random`, manual clock, step N frames, compare
  `getImageData` against a stored snapshot with a tolerance. One snapshot per
  effect.
- **SSR test**: `node -e "import('poofy')"` must not throw.
- **Size**: `size-limit` with the budgets in goal 2.
- **Perf**: a Playwright trace with the conditions in goal 3.
- One `pnpm check` runs typecheck, lint, tests, build and size.
- MIT license.

## 11. Phases

Each phase ends with `pnpm check` green.

| # | Phase | Done when |
|---|---|---|
| 0 | Repo setup | workspace, tsup, Biome, Vitest browser mode, `size-limit` and the playground run on an empty package |
| 1 | Core | stage, scheduler, contract, `down` and `click`, default skips, reduced motion and forced colors, dispose. SSR test and size budget pass. A test effect draws a pixel snapshot |
| 2 | Confetti | every item in the parity checklist is ticked |
| 3 | All triggers | the trigger by engine matrix passes in Chromium, WebKit and Firefox |
| 4 | Other 5 effects | one pixel snapshot per effect. Each runs in the playground with its default trigger and one other |
| 5 | React | the hook works in the playground's React page, rebinding rules tested, `"use client"` present in the build |
| 6 | Hardening | perf goal met, top layer test with a `<dialog>`, pointer capture test with a drag library, scroll test |
| 7 | Release | name, README, docs site, npm, shadcn registry |

## 12. Risks

| Risk | Mitigation |
|---|---|
| The trigger lookup table breaks tree-shaking and the size budget | Checked in phase 1. Fall back to explicit trigger imports. |
| `getComputedStyle` per emission is slow on large pages | Cache per target and theme, measure in phase 6. |
| `color-mix()` or `oklch()` not drawable by canvas in one engine | The probe returns the engine's computed color, test in all three engines. |
| Top-layer reorder flickers an open popover | Test in phase 6. Drop the reorder and document it if it flickers. |
| Effects in an `iframe` | Each document gets its own stage. Cross-frame effects are not supported. |
