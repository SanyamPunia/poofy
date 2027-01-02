# poofy

Small canvas effects that play at the pointer. You pick the effect and the
mouse interaction that plays it. Plain JavaScript or React.

Site, docs and playground: https://poofy.sanyam.sh

## Install

poofy installs through the shadcn CLI for now. The registry copies the
source into your `lib` folder. Each effect brings the core with it, and
`use-poofy` is the React hook.

```bash
npx shadcn@latest add https://poofy.sanyam.sh/r/confetti.json
# React
npx shadcn@latest add https://poofy.sanyam.sh/r/use-poofy.json
```

Imports then use your alias: `@/lib/poofy`, `@/lib/poofy/effects/confetti`
and `@/hooks/use-poofy`. The npm package names `poofy` and `@poofy/react`
are not published yet, so they do not resolve.

- The CLI needs a `components.json` in the project. Without one it stops at
  a question and installs nothing. Run `npx shadcn@latest init` first.
- To install by hand, copy `packages/poofy/src` into your `lib/poofy`. The
  files import each other by relative path.
- The source is formatted at 90 columns. Run your own formatter over
  `lib/poofy` if your project checks formatting.
- https://poofy.sanyam.sh/llms.txt is the whole reference as plain text, and
  https://poofy.sanyam.sh/r/registry.json lists every registry item.

### Agent skill

[`skills/poofy/SKILL.md`](skills/poofy/SKILL.md) teaches a coding agent the
API, the effects and the triggers.

```bash
npx skills add SanyamPunia/poofy
```

## Quick start

```js
import { poofy } from "@/lib/poofy";
import { confetti } from "@/lib/poofy/effects/confetti";

poofy(confetti, { on: "click" });
```

Each effect is its own entry point, so a page ships only the effects it
imports.

### React

```tsx
import { usePoofy } from "@/hooks/use-poofy";
import { confetti } from "@/lib/poofy/effects/confetti";

export function Button() {
  const ref = usePoofy(confetti, { on: "click" });
  return <button ref={ref}>Try me</button>;
}
```

For a page-wide effect in a server-rendered app, pass `target: "body"`.
`window` does not exist on the server.

```tsx
export function PageTrail() {
  usePoofy(trail, { on: "move", target: "body" });
  return null;
}
```

## Effects

| Effect | What it draws |
|---|---|
| `confetti` | A handful of tiny pixels that pop out and drift down |
| `ripple` | Soft rings that spread from the pointer |
| `sparkle` | Four-point stars that twinkle out and fade |
| `pop` | A word that bounces up and floats away, `+1` by default |
| `trail` | A ribbon that follows the pointer and fades behind it |
| `charge` | A ring that fills while you hold, then lets go |
| `poof` | A soft puff of smoke that billows out and fades |
| `burst` | Short lines that shoot out from the pointer and vanish |
| `hearts` | A few small hearts that float up and drift apart |
| `bubbles` | Little rings that rise as the pointer moves, then pop |
| `comet` | A glowing head with a soft tail that shrinks into the head at rest |
| `ink` | A brush stroke, thick on slow moves and thin on fast ones, that dries |
| `stardust` | Tiny stars shed along the path that twinkle and sink |
| `heartdust` | Hearts dropped every few steps that float up and sway |
| `sprinkles` | Little bits thrown off the path that flip and tumble |
| `echo` | Faded copies of the pointer left behind as it moves |
| `wake` | Small rings dropped left and right of the path |
| `prism` | A ribbon whose hue runs along its length |

Every effect takes its own `options`. The docs list each one with its default.

## Followers

A follower is not an effect. An effect plays at a point and fades. A follower
stays with the pointer from the first move over the target until the pointer
leaves, through any pause, and it moves with simple physics: it lags,
swings and settles.

| Follower | What it draws |
|---|---|
| `chain` | Dots on springs, each one chasing the one ahead |
| `swarm` | A few dots that orbit the pointer and catch up late |
| `rope` | A short string with a bead that hangs from the pointer and swings |
| `tail` | A tapered tail on springs that lags, swings and curls up |

```js
import { poofy } from "@/lib/poofy";
import { chain } from "@/lib/poofy/effects/followers/chain";

poofy(chain, { on: "follow" });
```

A follower runs only on `follow`, and the binding ignores it on any other
trigger. `follow` also takes streams, so `trail` on `follow` does not cut out
when the pointer rests. It ignores bursts, and it never starts on touch.

## Triggers

| Trigger | When it plays |
|---|---|
| `click` | A single click. Fast repeat clicks fire it only once |
| `dblclick` | The native double click |
| `rightclick` | A right click, ctrl+click on a Mac, or a long press on touch |
| `down` | A button or finger goes down |
| `up` | A button or finger comes back up |
| `enter` | The pointer arrives over the target |
| `leave` | The pointer goes away from the target |
| `move` | While the pointer moves. Ends when it rests |
| `drag` | Press and move. Starts after a few pixels |
| `hold` | Press and keep still. Reports progress up to one second |
| `wheel` | While the wheel or trackpad scrolls |
| `follow` | From the first move over the target until the pointer leaves. For followers and streams |

`on` takes one trigger or a list.

`click` plays the first click of a fast run at one spot and skips the rest,
because the browser counts those as a double or triple click. For an effect
on every press, use `down`.

## Config

```js
import { poofy, CONTROLS } from "@/lib/poofy";
import { ripple } from "@/lib/poofy/effects/ripple";

poofy(ripple, {
  on: ["down", "enter"],
  target: ".card",
  filter: (event) => !event.target.closest(CONTROLS),
  options: { radius: 40, color: "var(--brand)" },
});
```

| Field | Default | What it does |
|---|---|---|
| `on` | required | The trigger or triggers |
| `target` | `window` | An element, a selector for event delegation, or `window` |
| `pointerTypes` | all | Limit to `"mouse"`, `"pen"` or `"touch"` |
| `filter` | none | Return `false` to skip an event |
| `skip` | all on | Turn the default skips on or off |
| `limit` | none | The most live cost this binding may hold. The oldest effects go first |
| `options` | the effect's defaults | Options for the effect |

Colors accept any CSS color, including `var(--x)` and `currentColor`.

### Default skips

An effect does not play when a modifier key is down, when an earlier handler
called `preventDefault`, when the page has a text selection, or when the user
prefers reduced motion or forced colors. Turn any of these off through `skip`.

### Stopping

```js
const stop = poofy(confetti, { on: "click" });

stop(); // Removes the listeners. Live bursts finish on their own.
stop({ immediate: true }); // Also clears this binding's live effects.
```

## Fire from code

`fire` plays an effect once from your code, with no pointer event. Use it when
something finishes: a save, a copy, a payment.

```js
import { fire } from "@/lib/poofy";
import { confetti } from "@/lib/poofy/effects/confetti";

fire(confetti, button); // From the element's center.
// The defaults suit a click point. From a wide element, reach past its edges.
fire(confetti, button, { options: { count: 28, maxDistance: 120 } });
fire(confetti, { x: 200, y: 120 }); // A point, in viewport pixels.
```

- An element also sets the colors: `currentColor` and `var(--x)` resolve
  against it.
- The third argument takes `options` and `skip`. Only the `reducedMotion` and
  `forcedColors` skips apply, because there is no pointer event to check.
- A stream gets one point and ends. A follower, a hidden element and a call
  before `<body>` exists are ignored.
- It returns a function that removes the effect at once.

## Your own effect

```js
import { poofy, defineEffect } from "@/lib/poofy";

const dot = defineEffect({
  name: "dot",
  kind: "burst",
  defaults: { color: "currentColor", size: 8, life: 400 },
  cost: 1,
  create(point, options, env) {
    const color = env.color(options.color);
    let age = 0;
    return {
      step(dt) {
        age += dt;
        return age < options.life;
      },
      draw(g) {
        const t = age / options.life;
        g.globalAlpha = 1 - t;
        g.fillStyle = color;
        g.beginPath();
        g.arc(point.x, point.y, options.size * (1 - t), 0, Math.PI * 2);
        g.fill();
      },
      bounds() {
        const r = options.size;
        return { x: point.x - r, y: point.y - r, width: r * 2, height: r * 2 };
      },
    };
  },
});

poofy(dot, { on: "click" });
```

An effect must paint only inside its `bounds()`. The stage clears only that
area on the next frame.

## How it behaves

- Every binding shares one canvas and one animation loop.
- Listeners are passive. The library never calls `preventDefault`, never
  captures the pointer and never sets `touch-action`, so page behaviour does
  not change.
- Importing the library is safe during server rendering. Nothing touches
  `window` or `document` until a binding starts.

## Development

```bash
pnpm install
pnpm site    # the site on port 3300
pnpm dev     # the Vite playground
pnpm check   # typecheck, lint, build, unit tests, size, SSR and e2e
```

| Folder | Contents |
|---|---|
| `packages/poofy` | The core and the effects |
| `packages/react` | `@poofy/react`, the `usePoofy` hook |
| `apps/site` | The site, docs and playground |
| `apps/playground` | A Vite playground and the end-to-end suites |
| `skills/poofy` | The agent skill |
| `scripts/registry.mjs` | Builds the shadcn registry from the source |

## License

MIT. See [LICENSE](LICENSE).
