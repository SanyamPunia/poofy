# poofy implementation plan

This file turns `PLAN.md` into tasks. Scope: phases 0 to 6. Phase 7 (release)
is not in this plan.

## Decisions made for this plan

- **Types come from `tsc`, JavaScript from tsup.** TypeScript 7 is the native
  compiler, and tsup's `dts` option uses the TypeScript JS API. `tsc
  --emitDeclarationOnly` writes `dist/**/*.d.ts` beside tsup's output.
- **One skip option.** `PLAN.md` draft 2 had `reducedMotion` and
  `skip.reducedMotion`. Only `skip.reducedMotion` stays.
- **Colors.** `env.color()` returns plain color strings as they are. Only
  strings with `var(` or `currentColor` go through the probe element.
- **Trigger lookup.** Triggers sit in one static table. Phase 3 measures the
  size with all 11 triggers. If the budget fails, `on` changes to take trigger
  imports.
- **Development warnings** use
  `typeof process !== "undefined" && process.env.NODE_ENV !== "production"`.
- **Test fixture effect.** The phase 1 tests and playground use a fixture
  effect, `dot`, in `packages/poofy/test/fixtures/`. It is not exported. Phase
  2 replaces it in the playground with `confetti`.

## Layout

```
poofy/
  package.json            root scripts, dev dependencies
  pnpm-workspace.yaml
  biome.json
  tsconfig.base.json
  CLAUDE.md
  PLAN.md
  IMPLEMENTATION.md
  packages/poofy/
    package.json          exports map
    tsconfig.json
    tsup.config.ts
    vitest.config.ts
    .size-limit.json
    src/
      index.ts            public API
      core/
        types.ts          Effect, Instance, Env, TriggerPoint, config types
        dev.ts            DEV flag and warn()
        random.ts         seeded RNG (mulberry32)
        media.ts          lazy matchMedia for reduced motion and forced colors
        skips.ts          default skip rules
        colors.ts         color resolver with probe element
        listeners.ts      shared listener registry
        clock.ts          rAF clock, swappable in tests
        stage.ts          canvas, DPR, size, top layer, scroll offset, dirty clear
        scheduler.ts      frame loop, budget, eviction
        binding.ts        poofy(), stop()
        triggers/
          index.ts        trigger table
          pointer-type.ts last pointerdown type tracker
          down.ts
          click.ts
      effects/            phase 2 onward, one file per effect
    test/
      fixtures/dot.ts
      *.test.ts
  apps/playground/        Vite app
```

## Phase 0: repo setup

1. Write the root `package.json`, `pnpm-workspace.yaml`, `biome.json` and
   `tsconfig.base.json`.
2. Write `packages/poofy` with an empty `src/index.ts`, tsup config,
   Vitest browser config (Chromium, Firefox, WebKit) and `.size-limit.json`.
3. Write `apps/playground` with Vite, aliased to the library source.
4. Root scripts: `tc`, `lint`, `test`, `build`, `size`, `ssr`, and `check`,
   which runs all of them in order.
5. Write `CLAUDE.md` with the stack, the layout and the commands.

Done when `pnpm check` passes on the empty package.

## Phase 1: core

| Step | File | Work |
|---|---|---|
| 1 | `types.ts` | All public types from `PLAN.md` section 7. |
| 2 | `random.ts` | `createRandom(seed)`. Default seed from `Math.random`. |
| 3 | `clock.ts` | `Clock { now, request, cancel }`. Default uses rAF. `setClock()` for tests. |
| 4 | `media.ts`, `skips.ts` | Read `matches` at event time, so changes apply live. Rules: modifiers, `defaultPrevented`, selection, reduced motion, forced colors. |
| 5 | `colors.ts` | `createColorResolver(scope)`, cached per emission. |
| 6 | `listeners.ts` | `listen(target, type, handler, options)` with one native listener per target, type and phase. Returns an unlisten function. |
| 7 | `stage.ts` | Shared on `Symbol.for("poofy.runtime")` with the scheduler. Lazy canvas, popover where it exists, DPR cap 2 with `matchMedia` watch, `lvh` height, release memory when idle, clear the previous frame's dirty bounds, top-layer reorder. |
| 8 | `scheduler.ts` | Entries with cost, owner binding and spawn scroll. Budget 2000 with eviction. `dt` clamp 50 ms. Draw with scroll offset for bursts. Stops when empty and tells the stage to release or destroy. |
| 9 | `triggers/*` | `down` and `click` with the rules in `PLAN.md` section 5. Element, selector (delegation) and window targets. |
| 10 | `binding.ts` | Normalise config, attach triggers, apply `pointerTypes`, skips and `filter`, build `Env`, spawn. `stop({ immediate })`. Dev warning for a stream effect on a point trigger. |
| 11 | `index.ts` | Export `poofy`, `defineEffect`, `CONTROLS`, types. |

### Phase 1 tests

- `random.test.ts`: the same seed gives the same sequence.
- `skips.test.ts`: each rule skips, and `skip: { rule: false }` turns it off.
- `listeners.test.ts`: two handlers share one native listener, unlisten works.
- `triggers.test.ts`: `down` and `click` with real `PointerEvent`s. Keyboard
  click is skipped. `detail > 1` is skipped. Selector delegation works.
  `pointerTypes` filters, including `click` with the tracked type.
- `scheduler.test.ts`: the manual clock steps instances. `dt` is clamped.
  The budget evicts the same binding first. The loop stops when empty.
- `binding.test.ts`: `stop()` lets bursts finish. `stop({ immediate: true })`
  removes them. The stage goes away after the last binding.
- `stage.test.ts`: the canvas is created on first emission only. DPR is
  capped. The canvas width is 0 when idle.
- `visual.test.ts`: the `dot` fixture, seeded, stepped 10 frames, matches the
  expected pixels at known points.
- SSR: `node -e "import('./packages/poofy/dist/index.js')"`.
- Size: core under 4 KB.

Done when all of these pass in the three engines and the playground shows the
`dot` effect on `down` and `click`.

### Phase 1 status (2026-12-28): done

- `pnpm check` passes. 123 tests (41 per engine) pass in Chromium, Firefox and
  WebKit.
- Core size: 2.91 KB gzip with `down` and `click`. Nine more triggers come in
  phase 3, so the 4 KB budget is at risk there. See "Trigger lookup" above.
- Manual check in the playground: the effects draw at the pointer, take
  `var(--fx)` from the section, skip the button through `CONTROLS`, and draw
  above a modal dialog.
- Not covered yet: the `<dialog>` test only checks that the canvas is an open
  popover, not the paint order. Phase 6 adds a pixel check.
- Known limit: for an element target, React handlers run at the root, after
  the library's listener on the element. So `defaultPrevented` from a React
  handler is not seen there. A window target sees it. Document this in phase 7.

## Phase 2: confetti

1. `src/effects/confetti.ts` from the parity checklist in `PLAN.md` section 8.
2. Add `CONTROLS` use to the playground.
3. Visual snapshot test.
4. Size: core plus confetti under 4 KB.

### Phase 2 status (2026-12-28): done

- `src/effects/confetti.ts` holds the effect. `confetti-motion.ts` holds the
  pose math. `src/core/easing.ts` adds `cubicBezier`, exported for effects.
- `defineEffect` moved to `src/core/define.ts`, so an effect does not import
  the binding code.
- New config option `limit`: the most live cost one binding may hold. The
  portfolio's cap of 48 pixels is `limit: 48`. The global budget could not do
  this.
- Parity test: the portfolio keyframes play through WAAPI, and the canvas pose
  matches the browser's computed transform and opacity at 8 times for 4
  pixels, in all three engines.
- Side-by-side check in the playground: with the same seed, the two bursts
  have the same colors, sizes, spread and fade.
- The test teardown now fails a test that leaves bindings, cost or a canvas.

## Phase 3: all triggers

1. `dblclick`, `rightclick`, `up`, `enter`, `leave`.
2. Gesture runner: start, `update`, `end`, shared end events.
3. `move` and `drag` with coalesced events and point spacing.
4. `hold` with progress and the 10 px move limit.
5. `wheel` with idle end.
6. Trigger by engine matrix test. Size check with all triggers.

### Phase 3 status (2026-12-28): done

- All 11 triggers are in `src/core/triggers/`. Shared gesture code (spacing,
  velocity, coalesced samples, interrupt events) is in `gesture.ts`.
- The trigger contract changed. A trigger calls `accepts(event)` on the event
  that starts an interaction, then `emit` for a point or `begin` for a
  gesture. Skips run on the press, so a drag's own text selection does not
  cancel the drag.
- A burst on a gesture trigger plays at every spaced point. A stream on a
  point trigger gets `create` and then `end`.
- Size budget raised to 6 KB (owner decision). Core is 4.88 KB and core plus
  confetti is 5.71 KB.
- 243 tests (81 per engine) pass. The trigger by engine matrix is the
  `point-triggers` and `gesture-triggers` files, run in all three engines.
- Real input check: Playwright mouse input on the playground trigger grid
  fires each trigger exactly once in Chromium, Firefox and WebKit.
- Fixed constants, not options yet: spacing 6 px, idle end 150 ms, drag
  threshold 4 px, hold delay 150 ms, hold full at 1000 ms, hold slop 10 px.
  They become options only if an effect needs it.
- Risk for phase 4: core plus one effect must stay under 6 KB, so each new
  effect has about 1 KB of room.

## Phase 4: other five effects

`ripple`, `sparkle`, `pop`, `trail`, `charge`. Each gets a file, a visual
snapshot and a playground section with its default trigger and one other.

### Phase 4 status (2026-12-28): done

- `ripple`, `sparkle`, `pop`, `trail`, `charge` in `src/effects/`, each a
  subpath export. Shared helpers in `src/core/math.ts`.
- `test/effects.test.ts` runs every effect, confetti included, frame by frame
  on a clean canvas. It checks that nothing paints outside `bounds()`, that the
  effect paints, that it finishes, and that the same seed draws the same
  frame. A deliberately broken effect proves the harness catches a violation.
- Behaviour tests: ripple grows, sparkle travels, pop rises, trail fades after
  the gesture, and charge releases more and draws a longer arc with more
  progress.
- Real-browser check: screenshots of each effect in the playground. `trail`
  first drew one stroke per segment, and the overlaps showed dark beads. It
  now fills one tapered ribbon.
- Sizes (gzip): core plus any one effect is 5.41 to 5.71 KB, under 6 KB.
  Each effect alone is 616 to 912 B, under 1.5 KB.
- 336 tests pass in Chromium, Firefox and WebKit.
- `charge` needs `progress`, so `hold` is its only useful trigger. The
  playground shows it twice on `hold` with different options in place of a
  second trigger.

## Phase 5: React

`packages/react` with `usePoofy`, the rebinding rules, the `"use client"`
banner and a React page in the playground.

### Phase 5 status (2026-12-28): done

- `packages/react` exports `usePoofy(effect, config)`. It returns a ref for
  the element to bind, or binds `config.target` (window, selector, element).
- Core change: the skip rules are now read on each event, like `options`,
  `filter`, `pointerTypes` and `limit`. The hook passes getters, so a re-render
  with new values applies without a rebind.
- `on` is compared by value, so `["down", "up"]` written inline does not
  rebind.
- 24 hook tests (8 per engine): mount and unmount, window target, inline
  options with no rebind, live skips, rebind on a new `on`, no rebind for an
  equal array, StrictMode with one live binding, and a ref element that
  appears later.
- Build: `dist/index.js` starts with `"use client"`, checked by a script in
  the build. The hook is 533 B minified.
- Real-browser check of `react.html` in three engines: re-renders keep the
  same binding id, the like button's `pop` text follows state, and unmounting
  during a hold ends the stream and removes the binding.

## Phase 6: hardening

Perf trace (goal 3), `<dialog>` top-layer test, pointer capture test with a
drag library, scroll test, and a reread of `PLAN.md` against the code.

### Phase 6 status (2026-12-28): done

- End-to-end suite in `apps/playground/e2e/`, real input through Playwright,
  in Chromium, Firefox, WebKit, Pixel 7 and iPhone 15. It covers every
  trigger, every effect's paint and idle release, the default skips (keys,
  selection, controls, keyboard activation, reduced motion, forced colors),
  passive behaviour (nothing prevented, page scroll still works), dialog and
  popover top layer by screenshot pixel, pointer capture by `@use-gesture`
  and by the page, scroll, DPR 1 to 3, resize, body swap, `currentColor` at
  the event target, the React page and touch.
- Perf (goal 3): `trail` plus confetti and ripple on 10 clicks a second, 4x
  CPU throttle, DPR 2, 3 seconds. 176 frames against a baseline of 176, no
  long frames, p95 16.8 ms, about 0.2 ms of throttled script per frame.
- Bugs found by real input: on iOS WebKit a tap's `click` reports
  `pointerType` "mouse", so `pointerTypes: ["mouse"]` let taps through.
  Click-like triggers now take the type from the press.
- Bugs found by an independent review, each now with a test:
  - The canvas was offset by the body's margin in Firefox and WebKit, because
    `inset-inline:auto` overrode `left:0`.
  - One effect that threw stopped the frame loop for every binding. A
    throwing entry is now dropped and the loop goes on. `ripple` with 7 or
    more rings threw on a negative radius.
  - A canvas detached by a `<body>` swap (Turbo, htmx) was never put back.
  - `currentColor` and `var()` resolved at the binding scope, not at the
    element the event came from, against PLAN.md.
  - Dev warnings never showed in a bundled browser build, because bundlers
    leave `typeof process` alone. Checked with esbuild in a browser.
  - `wheel` did not end on blur or a hidden tab.
  - An empty `trail` stretched the dirty rect to the origin.
- `pnpm check` now ends with `pnpm e2e`.

