# CLAUDE.md

@~/.claude/rules/base.md

@~/.claude/rules/typescript.md

## Project overview

`poofy` plays a visual effect at the pointer on a pointer
interaction. The developer picks the effect and the trigger. `PLAN.md` is the
design and `IMPLEMENTATION.md` is the task list per phase. Read both before
changing the core.

The React rules in `~/.claude/rules/frontend.md` apply to `packages/react` and
`apps/site`. The core has no UI and no Tailwind.

## Commands

```bash
pnpm dev     # playground on Vite
pnpm site    # landing, docs and playground site on Next.js, port 3300
pnpm tc      # tsc in every package
pnpm lint    # biome check
pnpm build   # tsup for JS, tsc for .d.ts, then the site
pnpm test    # Vitest browser mode, Chromium, Firefox and WebKit
pnpm size    # size-limit budgets
pnpm ssr     # imports the build in Node, must not throw
pnpm e2e     # Playwright suites against the playground and the built site
pnpm check   # all of the above, this is the gate
```

## Stack declaration

| Parameter | This project |
|---|---|
| Package manager | `pnpm` workspace |
| Language | TypeScript 7 (native compiler), strict |
| Build | tsup for JavaScript, `tsc --emitDeclarationOnly` for types. tsup's `dts` uses the TypeScript JS API, which TypeScript 7 does not have |
| Tests | Vitest 5 browser mode with Playwright. No jsdom: it has no canvas and incomplete `PointerEvent` support |
| Formatter and linter | Biome |
| Size budget | `packages/poofy/.size-limit.json` |

## Layout

- `packages/poofy/src/core/` is the engine: stage, scheduler, triggers,
  listeners, skips, colors. Nothing in it may touch `window` or `document` at
  import time, because the SSR check imports the build in Node.
- `packages/poofy/src/core/triggers/` holds one file per trigger, the
  table in `index.ts` and shared gesture code in `gesture.ts`. A trigger calls
  `accepts` on the event that starts the interaction, then `emit` (point) or
  `begin` (gesture). It never creates instances itself.
- `packages/poofy/src/effects/` holds one file per effect, plus an optional
  `<name>-motion.ts` with its pure pose math, so tests can check the math
  alone. An effect imports only `core/easing.ts`, `core/math.ts` and
  types, never the stage, the scheduler or the binding. Built-in effects are
  typed `Effect<O>` directly, not through `defineEffect`, because an identity
  function would build to an empty shared chunk that bundlers warn about. A new effect also needs an
  entry in `tsup.config.ts`, the `exports` map and `.size-limit.json`. The
  playground resolves `poofy/<name>` to `src/effects/<name>.ts` by pattern.
- **Followers are a third kind, not effects.** `kind: "follower"` lives in
  `packages/poofy/src/effects/followers/`, one file each, plus `spring.ts`,
  the shared damped spring and frame step. `rope` is a verlet string and
  takes only the frame step and the fade from it. `rope` and `tail` cap each
  link's length after the physics step, because a fast pointer otherwise
  stretches them far past their size. `test/effects.test.ts` checks both. A follower stays with the
  pointer from the first move over the target until the pointer leaves, and
  runs only on the `follow` trigger. `follow` (`core/triggers/follow.ts`) is
  `move` without the idle timeout, built by `overTarget` in `move.ts`, and
  never starts on touch. With no timeout, a missed `pointerleave` would keep it
  forever (a removed target sends none), so while it lives a move in the
  target's root that is not over the target ends it. Entries of kind
  `follower` are `held`: the budget never drops them for another binding's
  effects, because a follower is almost always the oldest entry. The binding ignores a follower on any other trigger
  and a burst on `follow`, with a dev warning. Streams run on both. A new
  follower needs the same build entries as an effect, under
  `effects/followers/`, and `scripts/registry.mjs` ships `spring.ts` with each.
  On the site, followers have their own registry (`lib/followers.ts`), option
  docs (`FOLLOWER_OPTION_DOCS`), docs section and pad (`FollowerTry`), and a
  tab on the landing. They stay out of the pickers that pair an effect with a
  trigger. `EFFECT_TRIGGERS` in `lib/triggers.ts` is the
  trigger list without `follow`, for every picker that pairs with an effect.
- **Every effect must paint only inside its `bounds()`.** The stage clears only
  the last frame's bounds, so paint outside them stays on the page.
  `test/effects.test.ts` checks every effect for this on each frame. Add a new
  effect to its `ALL` list.
- **`fire()` plays an effect from code** (`core/fire.ts`), with no binding
  and no pointer event. `poofy()` and `fire()` both create instances through
  `core/play.ts`, so option merging, color scope and cost stay the same.
  Each call takes its own owner id, which its returned cancel removes. Only
  the `reducedMotion` and `forcedColors` skips apply, because the other
  skips read an event. A point from `fire()` has `trigger: "fire"`. It
  ignores an unrendered element (its box is at 0,0), a call before
  `<body>` exists and an effect that throws, with a dev warning, so it
  never throws into the caller. The docs demo (`components/docs/fire-try.tsx`)
  waits `DEMO_DELAY` before it fires, on purpose: a copy ends at once, and
  the pause shows that the effect comes when the work ends.
- `packages/poofy/test/` holds the browser tests. `test/fixtures/` holds test
  effects that are not exported.
- `packages/react/` is `@poofy/react`, the `usePoofy` hook. The build
  adds `"use client"` through tsup's `banner`, because esbuild drops
  module-level directives, and `scripts/check-directive.mjs` fails the build
  if it is missing. Its tests import core internals and fixtures from
  `packages/poofy` by relative path.
- `apps/playground/` is a Vite app that imports the library source through an
  alias, for manual checks. `index.html` is plain JavaScript, `react.html` is
  the React page.
- `apps/playground/e2e/` is the end-to-end suite. It drives real input
  (`page.mouse`, `page.touchscreen`, keyboard) through Playwright, never
  synthetic `dispatchEvent`. Projects: Chromium, Firefox and WebKit desktop,
  Pixel 7 and iPhone 15 for `touch.spec.ts`, and Chromium alone for
  `perf.spec.ts`. `e2e.html` and `src/e2e.ts` are its harness page: they put
  the library on `window.harness` and count each `create`, `update` and `end`.
  The harness is playground only and never ships.
- `apps/site/` is the public site at https://poofy.sanyam.sh (`SITE_URL` in
  `lib/constants.ts`): landing (`/`), `/effects`, `/docs` and `/playground`.
  It imports the built `dist` of both packages, so `pnpm build` runs the
  libraries first. Folders: `app/` routes, `components/landing/`,
  `components/effects/` (the `/effects` gallery and its tile), `components/docs/`, `components/playground/`, `components/site/` (header,
  footer, logo, effect marks, the mark swap, the sound toggle, providers and
  the page-wide confetti), `components/motion/` (the `Stagger` entrance and
  scroll reveal, `StaggerItem as="li"` inside lists, `Reveal`, which opens
  and closes the hero tiles' "Show more" like an accordion,
  and `useHeight`, which tweens a frame to its content's height. Closing fades the content
  out before the height shrinks, and opening grows the height before the
  content fades in, so the clip never cuts visible content) and `components/ui/` (button, choice, slider, tooltip, copy
  button, code block, language icon). `lib/` holds no
  React: `effects.ts` is the effect registry, `followers.ts` the follower
  registry, `categories.ts` the landing tabs, `triggers.ts` the trigger
  blurbs, `options.ts` the option docs, `snippet.ts` the code generator and
  `hue.ts` the one hue-to-class map. `e2e/` runs against `next start` on
  port 3301.
- **Site docs come from the library.** Option tables read each effect's real
  `defaults`. `lib/options.ts` and `lib/triggers.ts` use `satisfies` against
  the library types, so a renamed option or a new trigger is a type error
  until its docs exist.
- **Motion (`motion/react`) runs every transition.** `MotionConfig
  reducedMotion="user"` wraps the app. A sliding selection puts `layoutId` on
  a fill element only, never on text. The fill is `z-1` and every label
  `z-2` in one shared stacking context (no option sets its own z-index), so a
  sliding fill passes over the other options' backgrounds and under all their
  labels. Fieldsets that hold wrapping chip rows carry `w-full min-w-0`,
  because a fieldset sizes to its content and grew while torph morphed the
  line below. Stagger uses `delayChildren: stagger(...)`, because
  `staggerChildren` is deprecated.
- **torph morphs text that changes in place**: tooltip labels, the trigger
  name, counters, slider values, the "Show more" label and code. torph has no `"use client"`, so
  import it only from client components. Its root sets `vertical-align: top`,
  so inline uses add `align-baseline!`. Code morphs through the `syntax()`
  plugin in `lib/syntax-morph.ts`: it cuts the code into sugar-high tokens,
  each a box whose kind is colored by the `--sh-*` variables, and keeps the
  boxes at rest, so colors hold through a morph. The server renders
  sugar-high's HTML and torph takes over on mount. The hero word cycles
  through triggers with `rainbow()` in `lib/rainbow-morph.ts`, which gives each
  letter a mark hue the same way.
- **Sound is cuelume, kept quiet.** Every control plays the crisp `select`
  cue, never the sweeping `tap`, `navigate`, `open` or `close`. Volume is
  0.45 and the body carries `data-cuelume-emphasis="subtle"`. No sound on
  hover, effect pads or slider steps. The header toggle stores the choice in
  localStorage.
- **A mark is a pointer with its effect frozen at the tip** (`components/site/marks.tsx`). No faces or mascots.
- **An element with `data-fx-pad` plays its own effect.** The page-wide
  effect skips it and `CONTROLS`.
- **The visitor picks the page-wide effect.** `components/site/cursor-effect.ts`
  holds the choice in localStorage (`poofy-site:cursor`, confetti by default)
  through `useSyncExternalStore`. The hero tiles and the floating
  `CursorPill` set it, and `PageFx` plays it on the effect's own trigger.
  A one-color effect gets its hue as `color`, because its default
  `currentColor` is plain ink on most of the page.
- **The trigger lab's effects are one grid.** Folded, it shows the six and
  the current pick. Opening fades the rest in at their registry places and
  the pick glides to its slot (`layout="position"`), so nothing jumps
  between two lists.
- **The landing's effects section has one tab per kind, three cards each.**
  `CATEGORIES` in `lib/categories.ts` sorts `EFFECTS` by the library's
  `kind` (bursts, streams) and adds `FOLLOWERS`, so a new effect lands in its
  kind with no change there. Each category names its three `featured`
  cards, and "See all" opens `/effects?kind=<id>` for the rest. The tab
  lives in `?fx=`, read after mount, not through `useSearchParams`, so the
  grid stays in the prerendered page. `resolveItem` gives a card or a tile
  what it shows about an item from either registry. A follower links to its
  docs, because the playground pairs effects only.
- **`/effects` lists every effect and follower.** Filter pills (`?kind=`,
  read after mount like `?fx=`) and a search over names and blurbs. Tiles
  are four to a row from `lg`. The blurb sits under the name, two lines on
  every tile. Nothing may cover a pad, because the pad is where the reader
  tries the effect. Typing in
  the search only hides tiles, so a tile that comes back keeps its binding
  and does not stagger in again.
  On phones the pills drop their counts so the row fits. Never make a
  row of pills scroll: a scroller clips the chosen pill's ring and shadow.
  Any `overflow` frame around pills or cards needs padding inside it at
  least as deep as their shadow reaches (`-m-4 p-4` around the trigger
  lab's pills).
- **The landing shows six effects first elsewhere.** `FEATURED` and `MORE` in
  `lib/effects.ts` split the registry. The hero tiles and the trigger lab put
  the rest behind `ShowMore`. The cursor pill and the
  footer show the six, and the pill adds the visitor's pick when it is one
  of the extras. Docs and the playground list every effect.
- **A demo pad tells the reader what to do with `cueOf(trigger)`** from
  `lib/triggers.ts` ("Press and hold here"), never by printing the trigger
  name.
- **Each grid breaks where its content stops fitting.** The hero tiles
  sit in three columns below `md`, where six do not fit one row. The facts
  grid has four columns only from `xl`. `RefTable` stacks each row below
  `sm` and stays a real table, so "Copy page" still reads it.
  An effect card is one row below `sm`, the pad beside the text, and a
  column from `sm`. Its pad carries `shadow-tile`, which is deeper in dark.
- **Phones get a menu sheet.** Below `sm` the header shows the logo, the
  sound toggle and a menu button. `MobileNav` opens a full-screen modal
  `<dialog>` that slides in from the right, with the links and GitHub. The slide runs on the Web Animations
  API, because WebKit does not animate a dialog through `@starting-style`.
  The dialog uses `overflow-clip`, because WebKit scrolls a scrollable dialog
  sideways while the panel starts off screen. `html:has(dialog:modal)` locks
  the page scroll.
- **The cursor pill hides near the footer**, so it never covers the
  footer's links.
- **The cursor pill's tooltips glide.** `useGlideTips`
  (`components/landing/glide-tips.tsx`) shares one bubble across the pill's
  icons. It glides and tweens its width between icons and slides the labels
  in the direction of travel. The motion comes from penstroke (MIT), and
  the file keeps its credit. Every other tooltip is the CSS `Tooltip`.
- **Docs and playground on phones.** The docs sidebar becomes `DocsJump`, a
  sticky menu under the header that shares the sidebar's scroll tracking.
  Sections use `scroll-mt-32` below `lg` to clear it. The playground pad
  sticks above its controls at every width, so a slider can be tested while
  it moves.
- **Cards never move a fake pointer.** No demo plays on first render. An
  effect plays only on the reader's own input.
- **The shadcn registry is built, never committed.** `scripts/registry.mjs`
  reads `packages/*/src` and `skills/` and writes `apps/site/public/r`
  (ignored by git) before `next build`, so it is served at `/r/<item>.json`.
  Items: `poofy` (the core), one per effect, `use-poofy` and `skill`. Files
  keep the source layout under the user's `lib/poofy`, so relative imports
  still resolve. The hook's `"poofy"` import becomes `@/lib/poofy`. A new
  effect or core file needs no change to the script.
- **`skills/poofy/SKILL.md` is the agent skill.** `npx skills add
  SanyamPunia/poofy` finds it on GitHub. Keep it in step with the README
  when the API changes.
- **`app/not-found.tsx` is the 404 page.**
- **`/llms.txt` and `/docs.md` are the reference for agents.** Both serve
  `llmsText()` from `apps/site/lib/llms.ts`, which reads the same registries
  the docs page renders. A new docs section that an agent needs goes there
  too. `app/robots.ts` and `app/sitemap.ts` are generated, and each page sets
  its own canonical URL.
- **Every code sample takes its import paths from `IMPORT` in
  `lib/snippet.ts`.** They are the alias paths the registry installs to, since
  the npm packages are not published. When they are, change `IMPORT` and the
  README and skill samples together.
- **`app/opengraph-image.tsx` draws the social card** with `next/og` at build
  time, and `twitter-image.tsx` re-exports it. The renderer cannot read CSS
  variables or `next/font`, so it copies the light theme hexes and loads
  a static font from `apps/site/assets/` (Shantell Sans 600, OFL). It shows
  the pointer mark and the name only.
- **Code blocks share one line-number switch.** `LineNumbersToggle`
  (`components/ui/line-numbers.tsx`) sits left of copy and stores the choice
  in localStorage, so every block follows it. The gutter is `aria-hidden`, so
  copy and "Copy page" get the code alone. Terminal blocks have no toggle.
- **A snippet that builds on one shown before it passes `base`** to
  `CodeBlock`. `lib/line-diff.ts` finds the lines it adds, and the block
  highlights them. Derive the second snippet from the first in code, so the
  two cannot drift.
- **"Copy page" reads the rendered article** (`lib/page-markdown.ts`). Code
  comes from `data-code` and `data-code-lang` on `CodeBlock` and
  `InstallPill`, because torph repeats its text for screen readers. Buttons,
  navs, icons, `aria-hidden` and `data-fx-pad` elements are left out. New
  docs markup must still read as Markdown: check the copy after a change.
- **Docs headings link to themselves.** `HeadingLink` covers each heading
  that has an id. A click scrolls the window smoothly to the section, puts
  the id in the URL with `replaceState` and copies the link. It is a button,
  so "Copy page" skips it and keeps the heading text.
- **A sliding nav fill moves only after reader input.** A reload restores
  the scroll after the first paint, and the fill must not slide to the
  restored section. `useReaderMoved` in `docs-nav.tsx` gates `layoutId`.
- **Real input finds what unit tests cannot.** WebKit on iOS reports a tap's
  `click` with `pointerType` "mouse", so click-like triggers take the type
  from the press. A change to a trigger needs an e2e case, not only a unit
  test.

## Site stack declaration

| Parameter | `apps/site` |
|---|---|
| Framework | Next.js 16 App Router, Turbopack. Tailwind 4 through `@tailwindcss/turbopack`, not PostCSS |
| Fonts | Shantell Sans (`font-display`, informal axis at 45), Figtree (body), JetBrains Mono (`font-mono`). `app/fonts.ts` loads cut files from `assets/fonts/` with `next/font/local`: a preloaded core file and an extended file behind `unicode-range` per font. `assets/fonts/README.md` has the cut. The fallbacks in `globals.css` keep the metrics `next/font/google` made for the full fonts |
| Color tokens | `app/globals.css` `@theme`: `bg`, `surface`, `surface-hover`, `raised`, `stroke`, `stroke-strong`, `ink`, `ink-secondary`, `ink-muted`, `inverse`, `inverse-hover`, `on-inverse`, plus the mark hues and the `logo-*` language logo colors (from svgl.app, used by `components/ui/lang-icon.tsx`). Dark values come from `prefers-color-scheme`. No hex in components, except the playground's color swatches, which are effect option values |
| Type scale | `text-hero`, `display`, `title`, `lead`, `body`, `small`, `tiny` |
| Text wrap | `globals.css` base layer: `balance` on `h1` to `h3`, `pretty` on `p`. No per-element `text-balance` on headings or `text-pretty` on paragraphs |
| Text contrast | Every `ink-*` token clears 4.5:1 on `bg` and `surface` in both themes |
| Icons | Phosphor, `*Icon` exports, `/dist/ssr` in server components |
| Focus | `.focus-ring` |
| Page width | `PAGE_WIDTH` in `lib/constants.ts` |
| Button heights | `size` prop on `Button`: `sm`, `md`, `lg` |

## React hook rules

- **Only `effect`, `on` and the target cause a rebind.** Every other config
  field goes to the core through getters on a ref, and the core reads them on
  each event. A new core config field must be read at event time too, or the
  hook silently keeps the first render's value.
- **A page-wide binding in a server-rendered app uses `target: "body"`.**
  `window` does not exist during SSR, so `target: window` throws there.

## Rules

- **The core never changes page behaviour.** No `preventDefault`, no pointer
  capture, no `touch-action`, passive listeners only.
- **One canvas for every binding.** The stage lives on
  `Symbol.for("poofy.runtime")`, with the scheduler, so two copies of the library share it.
- **Tests use the manual clock and a seeded random.** Never assert on real
  frame timing.

## Hot path

`tick` in `scheduler.ts` and every effect's `step`, `draw` and `bounds` run
on each frame for each live effect. A play runs many times per event during
a gesture. `test/hot-path.test.ts` checks the countable rules.

- **No allocation per entry or per particle in a frame.** No new arrays,
  objects or closures in `tick`, `step`, `draw` or `bounds`. Reuse one object
  per instance (`createBox().rect()`, the confetti pose) and reset arrays with
  `length = 0`.
- **No document query or forced layout on every play.** Work that walks the
  document runs at most once per frame, like the top-layer check keyed on
  `stage.checked`. An idle loop has no frame id, so every idle play checks:
  a key of `null` would match the last idle play and skip a modal that
  opened since. A frame reads `scrollX` and `scrollY` at most once.
- **Measure once what does not change.** Colors and option values are read
  on create, not on every frame. Text metrics are not stable: a web font can
  load mid-animation, so `pop` measures on every draw.
- **Mixed library copies share one loop.** The copy that started the loop
  runs its own `tick`, which can be an older version. Work a play needs must
  not depend on the new `tick` running it.
- **Prove a change with numbers, not by reading the code.** Pixel output must
  stay identical under the seeded random and the manual clock. Keep a change
  only if it moves a measured number: frame time, allocations, input cost or
  gzip size.
- **Budgets in `.size-limit.json` sit just above the current sizes.** Raise
  one only with a reason in the commit body.
