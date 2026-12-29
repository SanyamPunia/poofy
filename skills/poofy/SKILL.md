---
name: poofy
description: Add pointer effects with poofy (confetti, ripple, sparkle, pop, trail, charge, poof, burst, hearts, bubbles) on click, hover, drag, hold, scroll and other pointer interactions, in plain JavaScript or React. Use when the user asks for click confetti, a cursor trail, a ripple on press, a hold-to-charge ring, or any small effect at the pointer.
---

# poofy

poofy plays a small canvas effect at the pointer when a pointer interaction
happens. The developer picks the effect and the trigger.

- Source: https://github.com/SanyamPunia/poofy
- Docs and playground: https://poofy.sanyam.sh/docs
- Full reference: https://github.com/SanyamPunia/poofy/blob/main/README.md

## Install

Install from the shadcn registry. The source goes into the project's `lib`
folder, so imports use the project alias, not a package name.

```bash
npx shadcn@latest add https://poofy.sanyam.sh/r/confetti.json
# React hook
npx shadcn@latest add https://poofy.sanyam.sh/r/use-poofy.json
```

Each effect is its own item: `confetti`, `ripple`, `sparkle`, `pop`, `trail`,
`charge`, `poof`, `burst`, `hearts`, `bubbles`. Each one installs the core
(`poofy`) too.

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

Good pairs: `confetti`, `sparkle`, `pop`, `poof` and `hearts` on `click`.
`ripple` and `burst` on `down`. `trail` and `bubbles` on `move` or `drag`.
`charge` on `hold`.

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

- In a server-rendered app (Next.js), bind the whole page with
  `target: "body"`. `window` does not exist on the server.
- Keep effects off controls with `filter: (e) => !e.target.closest(CONTROLS)`.
  `CONTROLS` comes from `@/lib/poofy`.
- Keep the effect object at module scope in React. A new object each render
  binds again each render.
- `stop()` removes the listeners. `stop({ immediate: true })` also clears
  live effects.
- A custom effect uses `defineEffect` and must paint only inside its
  `bounds()`. See the README for an example.
