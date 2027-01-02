---
name: poofy
description: Add pointer effects with poofy (confetti, ripple, sparkle, pop, trail, charge, poof, burst, hearts, bubbles, comet, ink, stardust, heartdust, sprinkles, echo, wake, prism) and followers (chain, swarm, rope, tail) on click, hover, drag, hold, scroll and other pointer interactions, in plain JavaScript or React. Use when the user asks for click confetti, a cursor trail, a ripple on press, a hold-to-charge ring, dots that follow the cursor, or any small effect at the pointer.
---

# poofy

poofy plays a small canvas effect at the pointer when a pointer interaction
happens. The developer picks the effect and the trigger.

- Source: https://github.com/SanyamPunia/poofy
- Docs and playground: https://poofy.sanyam.sh/docs
- Full reference: https://poofy.sanyam.sh/llms.txt

## Install

Install from the shadcn registry. The source goes into the project's `lib`
folder, so imports use the project alias, not a package name.

```bash
npx shadcn@latest add https://poofy.sanyam.sh/r/confetti.json
# React hook
npx shadcn@latest add https://poofy.sanyam.sh/r/use-poofy.json
```

The CLI needs a `components.json` in the project. Without one it stops at a
question, installs nothing and still exits 0. Check for the file first. If it
is missing, run `npx shadcn@latest init`, or copy `packages/poofy/src` from
the repository into `lib/poofy` by hand. After the install, check that
`lib/poofy/index.ts` exists.

The source is formatted at 90 columns. Run the project's formatter over
`lib/poofy` if the project checks formatting.

Each effect is its own item: `confetti`, `ripple`, `sparkle`, `pop`, `trail`,
`charge`, `poof`, `burst`, `hearts`, `bubbles`, `comet`, `ink`,
`stardust`, `heartdust`, `sprinkles`, `echo`, `wake`, `prism`. The
followers are `chain`, `swarm`, `rope` and `tail`. Each one installs the core (`poofy`) too.

## Use

```ts
import { poofy } from "@/lib/poofy";
import { confetti } from "@/lib/poofy/effects/confetti";

const stop = poofy(confetti, { on: "click" });
```

React:

```tsx
import { usePoofy } from "@/hooks/use-poofy";
import { sparkle } from "@/lib/poofy/effects/sparkle";

export function LikeButton() {
  const ref = usePoofy(sparkle, { on: "click" });
  return <button ref={ref}>Like</button>;
}
```

## Fire from code

For an effect after something finishes (a save, a copy, a payment), call
`fire` instead of binding a trigger. It needs no hook in React.

```ts
import { fire } from "@/lib/poofy";
import { confetti } from "@/lib/poofy/effects/confetti";

fire(confetti, button); // From the element's center, in its colors.
fire(confetti, { x: 200, y: 120 }); // A point, in viewport pixels.
```

`fire` respects reduced motion and forced colors, ignores followers and
hidden elements, and returns a function that removes the effect at once.
Effect defaults suit a click point. From a wide element, raise the reach, for
example `{ options: { count: 28, maxDistance: 120 } }` for confetti.

## Pick a trigger

`on` takes one trigger or a list.

| Trigger | Plays when |
|---|---|
| `click`, `dblclick`, `rightclick` | The click happens |
| `down`, `up` | A button or finger goes down or comes up |
| `enter`, `leave` | The pointer arrives over or leaves the target |
| `move` | While the pointer moves |
| `drag` | Press and move |
| `hold` | Press and keep still. Progress runs up to one second |
| `wheel` | While the wheel or trackpad scrolls |
| `follow` | From the first move over the target until the pointer leaves |

`click` plays the first click of a fast run at one spot and skips the rest.
For an effect on every press, use `down`.

Good pairs: `confetti`, `sparkle`, `pop`, `poof` and `hearts` on `click`.
`ripple` and `burst` on `down`. `trail`, `bubbles`, `comet`, `stardust`,
`heartdust`, `sprinkles`, `echo`, `wake` and `prism` on `move` or `drag`.
`ink` on `drag`.
`charge` on `hold`.

## Followers

A follower stays with the pointer while it is over the target, through any
pause, and it moves with simple physics. Effects play once and fade.

```ts
import { chain } from "@/lib/poofy/effects/followers/chain";
import { swarm } from "@/lib/poofy/effects/followers/swarm";
import { rope } from "@/lib/poofy/effects/followers/rope";

poofy(chain, { on: "follow" });
```

- A follower runs only on `follow`. On any other trigger it is ignored.
- `follow` also takes streams (`trail`), never bursts, and never starts on touch.

## Config

| Field | Default | What it does |
|---|---|---|
| `on` | required | The trigger or triggers |
| `target` | `window` | An element, a selector (event delegation) or `window` |
| `pointerTypes` | all | Limit to `"mouse"`, `"pen"` or `"touch"` |
| `filter` | none | Return `false` to skip an event |
| `skip` | all on | Turn default skips off: modifier keys, `preventDefault`, text selection, reduced motion, forced colors |
| `limit` | none | Most live cost the binding may hold |
| `options` | effect defaults | Options for the effect, such as `color` and `radius` |

Colors accept any CSS color, including `var(--brand)` and `currentColor`.

## Rules

- With no `target`, the whole page is bound, and that is safe on the server.
  Do not write `target: window` in code that also renders on the server
  (Next.js), because `window` does not exist there. Use `target: "body"`.
- The `selection` skip stops every click while the page has a text
  selection, and a double click on text makes one. For an effect that plays
  on every click, pass `skip: { selection: false }`.
- The canvas is in the browser's top layer. Nothing on the page can sit above
  it, a custom cursor included.
- The names `poofy` and `@poofy/react` are not on npm. Never import them.
- Keep effects off controls with `filter: (e) => !e.target.closest(CONTROLS)`.
  `CONTROLS` comes from `@/lib/poofy`.
- Keep the effect object at module scope in React. A new object each render
  binds again each render.
- `stop()` removes the listeners. `stop({ immediate: true })` also clears
  live effects.
- A custom effect uses `defineEffect` and must paint only inside its
  `bounds()`. See the README for an example.
