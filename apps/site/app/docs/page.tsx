import type { Metadata } from "next";
import Link from "next/link";
import { CopyPage } from "@/components/docs/copy-page";
import { DocsJump, DocsNav, type NavGroup } from "@/components/docs/docs-nav";
import { EffectTry } from "@/components/docs/effect-try";
import { FireTry } from "@/components/docs/fire-try";
import { FollowerTry } from "@/components/docs/follower-try";
import { C, DocSection, Item, List, P, RefTable, SubHead } from "@/components/docs/prose";
import { Mark } from "@/components/site/marks";
import { CodeBlock } from "@/components/ui/code-block";
import { InstallPill } from "@/components/ui/install-pill";
import { GITHUB_URL, NAME, PAGE_WIDTH, SITE_URL } from "@/lib/constants";
import { EFFECTS } from "@/lib/effects";
import { FOLLOWERS } from "@/lib/followers";
import { CONFIG_DOCS, FOLLOWER_OPTION_DOCS, OPTION_DOCS, SKIP_DOCS } from "@/lib/options";
import { FIRE, FIRE_REACT, IMPORT, snippet } from "@/lib/snippet";
import { TRIGGERS } from "@/lib/triggers";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Docs",
  description: `How to install ${NAME}, bind an effect to a trigger, use it from React and write your own effect.`,
  alternates: { canonical: "/docs", types: { "text/markdown": "/docs.md" } },
};

const INIT = "npx shadcn@latest init";

const HOOK = `npx shadcn@latest add ${SITE_URL}/r/use-poofy.json`;

const SKILL = `npx skills add ${GITHUB_URL.replace("https://github.com/", "")}
# or
npx shadcn@latest add ${SITE_URL}/r/skill.json`;

const GROUPS: readonly NavGroup[] = [
  {
    title: "Start",
    items: [
      { id: "install", label: "Install" },
      { id: "quick-start", label: "Quick start" },
      { id: "react", label: "React" },
    ],
  },
  {
    title: "Reference",
    items: [
      { id: "config", label: "Config" },
      { id: "triggers", label: "Triggers" },
      { id: "effects", label: "Effects" },
      { id: "followers", label: "Followers" },
      { id: "skips", label: "Default skips" },
      { id: "stop", label: "Stopping" },
      { id: "fire", label: "Fire from code" },
    ],
  },
  {
    title: "More",
    items: [
      { id: "custom", label: "Your own effect" },
      { id: "behaviour", label: "How it behaves" },
      { id: "agents", label: "AI agents" },
    ],
  },
];

const QUICK = snippet("confetti", "click");

// The quick start again, bound to the cards only. The block highlights the
// line that differs from QUICK.
const SCOPED = QUICK.replace('{ on: "click" }', '{ on: "click", target: ".card" }');

const FILTERED = `import { poofy, CONTROLS } from "${IMPORT.core}";
import { ripple } from "${IMPORT.effect("ripple")}";

// Ripples on cards, but not on the buttons inside them.
poofy(ripple, {
  on: ["down", "enter"],
  target: ".card",
  filter: (event) => !event.target.closest(CONTROLS),
  options: { radius: 40, color: "var(--brand)" },
});`;

const REACT_PAGE = `import { usePoofy } from "${IMPORT.hook}";
import { trail } from "${IMPORT.effect("trail")}";

export function PageTrail() {
  // "body", not window: this component also renders on the server,
  // where window does not exist.
  usePoofy(trail, { on: "move", target: "body" });
  return null;
}`;

const FOLLOW = `import { poofy } from "${IMPORT.core}";
import { sparkle } from "${IMPORT.effect("sparkle")}";
import { chain } from "${IMPORT.follower("chain")}";

poofy(sparkle, { on: "click" }); // An effect: plays and fades.
poofy(chain, { on: "follow" }); // A follower: stays with the pointer.`;

const STOP = `const stop = poofy(confetti, { on: "click" });

stop(); // Removes the listeners. Live bursts finish on their own.
stop({ immediate: true }); // Also clears this binding's live effects.`;

const CUSTOM = `import { poofy, defineEffect } from "${IMPORT.core}";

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
      bounds: () => ({
        x: point.x - options.size,
        y: point.y - options.size,
        width: options.size * 2,
        height: options.size * 2,
      }),
    };
  },
});

poofy(dot, { on: "click" });`;

const show = (value: unknown) => JSON.stringify(value);

const LINK =
  "focus-ring rounded-sm text-ink underline decoration-stroke-strong underline-offset-4 transition-all duration-150 hover:decoration-ink";

export default function DocsPage() {
  return (
    <div className={cn(PAGE_WIDTH, "flex gap-12 pt-12")}>
      <aside className="sticky top-24 hidden h-fit w-48 shrink-0 lg:block">
        <DocsNav groups={GROUPS} />
      </aside>

      <article className="flex min-w-0 max-w-3xl flex-1 flex-col gap-16">
        <DocsJump groups={GROUPS} />
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <h1 className="font-display text-display font-semibold text-ink">Docs</h1>
            <CopyPage />
          </div>
          <p className="text-lead text-ink-secondary">
            {NAME} plays a small effect at the pointer when something happens: a click, a
            press, a drag, a hold. You choose the effect and the moment.
          </p>
        </header>

        <DocSection id="install" title="Install">
          <P>
            Install with the shadcn CLI. It copies the source into your <C>lib</C> folder,
            so you own the code. Each effect is one item and brings the core with it.
          </P>
          <div>
            <InstallPill />
          </div>
          <P>For React, add the hook too.</P>
          <CodeBlock code={HOOK} label="Terminal" />
          <P>
            Imports then use your own alias: <C>{IMPORT.core}</C>,{" "}
            <C>{IMPORT.effect("confetti")}</C> and <C>{IMPORT.hook}</C>. {NAME} is not on
            npm yet, so no package name resolves.
          </P>
          <P>
            The CLI needs a <C>components.json</C> in the project. Without one it stops at
            a question and installs nothing, so create it first.
          </P>
          <CodeBlock code={INIT} label="Terminal" />
          <List>
            <Item>
              To install by hand, copy <C>packages/poofy/src</C> from{" "}
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className={LINK}>
                GitHub
              </a>{" "}
              into <C>lib/poofy</C>. The files import each other by relative path.
            </Item>
            <Item>
              The source is formatted at 90 columns. Run your own formatter over{" "}
              <C>lib/poofy</C> if your project checks formatting.
            </Item>
            <Item>
              <a href="/r/registry.json" className={LINK}>
                /r/registry.json
              </a>{" "}
              lists every item the registry serves.
            </Item>
          </List>
        </DocSection>

        <DocSection id="quick-start" title="Quick start">
          <P>
            Import <C>poofy</C> and one effect, then say which trigger plays it. Each
            effect is its own import, so only the effects you use end up in your bundle.
          </P>
          <CodeBlock code={QUICK} />
          <P>
            With no <C>target</C>, the whole page is bound. Pass an element or a selector
            to bind less. A selector uses event delegation, so elements added later work
            too.
          </P>
          <CodeBlock code={SCOPED} base={QUICK} />
        </DocSection>

        <DocSection id="react" title="React">
          <P>
            <C>usePoofy</C> takes the same arguments and returns a ref. Put the ref on the
            element to bind.
          </P>
          <CodeBlock code={snippet("sparkle", "click", {}, "react")} label="React" />
          <P>To bind the whole page from a component, pass a selector as the target.</P>
          <CodeBlock code={REACT_PAGE} label="React" />
          <List>
            <Item>
              The hook binds again only when the effect, <C>on</C> or the target changes.
              Every other field is read when an event happens, so inline objects and
              functions are fine.
            </Item>
            <Item>
              Keep the effect at module scope. A new effect object on each render binds
              again each render.
            </Item>
            <Item>
              The hook file starts with <C>&quot;use client&quot;</C>, so it works inside
              the Next.js App Router.
            </Item>
          </List>
        </DocSection>

        <DocSection id="config" title="Config">
          <P>
            The second argument to <C>poofy</C> and <C>usePoofy</C>.
          </P>
          <RefTable
            head={["Field", "Type", "What it does"]}
            rows={[
              ["on", "Trigger | Trigger[]", CONFIG_DOCS.on],
              ["target", "Element | string | Window", CONFIG_DOCS.target],
              [
                "options",
                "Partial<Options>",
                "Overrides for the effect’s defaults. See each effect below.",
              ],
              ["pointerTypes", "PointerKind[]", CONFIG_DOCS.pointerTypes],
              ["filter", "(event) => boolean", CONFIG_DOCS.filter],
              ["skip", "Partial<SkipRules>", CONFIG_DOCS.skip],
              ["limit", "number", CONFIG_DOCS.limit],
            ]}
          />
          <P>
            Fields combine. This plays on press and on hover inside each card, and{" "}
            <C>filter</C> with <C>CONTROLS</C> leaves out the buttons and links in it.
          </P>
          <CodeBlock code={FILTERED} />
        </DocSection>

        <DocSection id="triggers" title="Triggers">
          <P>
            Point triggers play an effect once. Gesture triggers play while the gesture
            lasts, and stream effects like <C>trail</C> and <C>charge</C> follow it. A
            burst effect on a gesture plays at every step. <C>follow</C> is for{" "}
            <a href="#followers" className={LINK}>
              followers
            </a>
            .
          </P>
          <RefTable
            head={["Trigger", "Kind", "When it plays"]}
            rows={TRIGGERS.map((t) => [t.name, t.kind, t.blurb] as const)}
          />
          <P>
            <C>click</C> plays the first click of a fast run at one spot and skips the
            rest, because the browser counts those as a double or triple click. For an
            effect on every press, use <C>down</C>.
          </P>
          <P>
            Gestures also tell the effect more: <C>hold</C> reports <C>progress</C> from 0
            to 1, <C>move</C> and <C>drag</C> report <C>velocity</C>, and <C>wheel</C>{" "}
            reports <C>direction</C> and <C>delta</C>.
          </P>
        </DocSection>

        <DocSection id="effects" title="Effects">
          <P>
            Pass any of these in <C>options</C>. Colors accept any CSS color, including{" "}
            <C>var(--x)</C> and <C>currentColor</C>, which resolve at the element the
            event came from.
          </P>
          {EFFECTS.map((entry) => {
            const docs = OPTION_DOCS[entry.name];
            const defaults = entry.effect.defaults as Record<string, unknown>;
            return (
              <div key={entry.name} className="flex flex-col gap-3">
                <SubHead id={`effect-${entry.name}`}>
                  {/* A block flex row, so the h3 is as tall as the mark and the
                      link icon centers on the row. Inline-flex sat on the
                      baseline and added space below it. */}
                  <span className="flex items-center gap-2">
                    <Mark name={entry.name} className="size-8" />
                    {entry.name}
                  </span>
                </SubHead>
                <P>
                  {entry.blurb} It is a {entry.effect.kind}, and reads best on{" "}
                  <C>{entry.trigger}</C>.{" "}
                  <Link
                    href={`/playground?effect=${entry.name}&on=${entry.trigger}`}
                    data-cuelume-navigate="select"
                    className={LINK}
                  >
                    Tune it in the playground
                  </Link>
                  .
                </P>
                {/* Beside the code, the pad takes the code block's height, so the
                    block never stretches past its code. */}
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
                  <CodeBlock
                    code={`import { ${entry.name} } from "${IMPORT.effect(entry.name)}";`}
                  />
                  <EffectTry name={entry.name} />
                </div>
                <RefTable
                  head={["Option", "Default", "What it does"]}
                  rows={Object.keys(docs).map(
                    (key) => [key, show(defaults[key]), docs[key] ?? ""] as const,
                  )}
                />
              </div>
            );
          })}
        </DocSection>

        <DocSection id="followers" title="Followers">
          <P>
            A follower is not an effect. An effect plays at a point and fades. A follower
            stays with the pointer from the moment it moves over the target until it
            leaves, through any pause, and its dots have mass: they lag, overshoot and
            settle.
          </P>
          <CodeBlock code={FOLLOW} />
          <List>
            <Item>
              A follower runs only on <C>follow</C>. On any other trigger the binding
              ignores it and warns in development.
            </Item>
            <Item>
              <C>follow</C> also takes streams. <C>trail</C> on <C>follow</C> does not cut
              out when the pointer rests. It ignores bursts.
            </Item>
            <Item>
              A finger has no hover, so <C>follow</C> never starts on touch.
            </Item>
          </List>
          {FOLLOWERS.map((entry) => {
            const docs = FOLLOWER_OPTION_DOCS[entry.name];
            const defaults = entry.effect.defaults as Record<string, unknown>;
            return (
              <div key={entry.name} className="flex flex-col gap-3">
                <SubHead id={`follower-${entry.name}`}>{entry.name}</SubHead>
                <P>{entry.blurb}</P>
                <CodeBlock
                  code={`npx shadcn@latest add ${SITE_URL}/r/${entry.name}.json`}
                  label="Terminal"
                />
                <CodeBlock
                  code={`import { ${entry.name} } from "${IMPORT.follower(entry.name)}";`}
                />
                <FollowerTry name={entry.name} />
                <RefTable
                  head={["Option", "Default", "What it does"]}
                  rows={Object.keys(docs).map(
                    (key) => [key, show(defaults[key]), docs[key] ?? ""] as const,
                  )}
                />
              </div>
            );
          })}
        </DocSection>

        <DocSection id="skips" title="Default skips">
          <P>
            Out of the box an effect does not play in these cases. Turn any of them off
            with <C>skip</C>, for example <C>{"skip: { selection: false }"}</C>.
          </P>
          <RefTable
            head={["Rule", "Default", "Skips when"]}
            rows={(Object.keys(SKIP_DOCS) as (keyof typeof SKIP_DOCS)[]).map(
              (k) => [k, "true", SKIP_DOCS[k]] as const,
            )}
          />
          <P>
            The library also skips the click that ends a text selection, and a keyboard
            press on a button never counts as a click.
          </P>
          <P>
            A double click on text selects a word. While that selection exists, the{" "}
            <C>selection</C> rule skips every click on the page. Turn it off for an effect
            that plays on every click.
          </P>
        </DocSection>

        <DocSection id="stop" title="Stopping">
          <P>
            <C>poofy</C> returns a function that removes the binding. In React, unmounting
            does this for you.
          </P>
          <CodeBlock code={STOP} />
        </DocSection>

        <DocSection id="fire" title="Fire from code">
          <P>
            <C>fire</C> plays an effect once, from your code and not from a pointer event.
            Use it when something finishes: a save, a copy, a payment. Pass an element to
            play from its center, or a point in viewport pixels.
          </P>
          <FireTry />
          <CodeBlock code={FIRE} />
          <P>In React, call it from a handler. It needs no hook.</P>
          <CodeBlock code={FIRE_REACT} label="React" />
          <List>
            <Item>
              An element also sets the colors: <C>currentColor</C> and <C>var(--x)</C>{" "}
              resolve against it.
            </Item>
            <Item>
              The third argument takes <C>options</C> and <C>skip</C>. Only the{" "}
              <C>reducedMotion</C> and <C>forcedColors</C> skips apply, because there is
              no pointer event to check.
            </Item>
            <Item>
              A stream gets one point and ends. A follower needs a pointer, so <C>fire</C>{" "}
              ignores it.
            </Item>
            <Item>
              <C>fire</C> returns a function that removes the effect at once. You can
              leave it unused, because the effect finishes on its own.
            </Item>
          </List>
        </DocSection>

        <DocSection id="custom" title="Your own effect">
          <P>
            An effect is a plain object. <C>create</C> gets the point, the options and an
            environment, and returns an instance the shared frame loop steps and draws.
          </P>
          <CodeBlock code={CUSTOM} />
          <List>
            <Item>
              <C>step(dt)</C> advances by <C>dt</C> ms and returns false when the instance
              is done.
            </Item>
            <Item>
              <C>draw(g)</C> paints in CSS pixels on a 2D canvas context.
            </Item>
            <Item>
              <C>bounds()</C> returns the area it painted. Only that area is cleared next
              frame, so paint nothing outside it.
            </Item>
            <Item>
              A <C>stream</C> effect also gets <C>update(point)</C> while the gesture
              lasts and <C>end(point)</C> when it stops.
            </Item>
            <Item>
              A <C>follower</C> gets the same calls on <C>follow</C>, and lives until
              <C>end</C>, so it keeps stepping while the pointer rests.
            </Item>
            <Item>
              Use <C>env.random()</C> in place of <C>Math.random()</C>, and{" "}
              <C>env.color()</C> to turn CSS colors into canvas colors.
            </Item>
          </List>
        </DocSection>

        <DocSection id="behaviour" title="How it behaves">
          <List>
            <Item>
              All effects share one canvas above the page. It shows above open dialogs and
              popovers too, and it never takes pointer input.
            </Item>
            <Item>
              The canvas is in the browser&apos;s top layer. Nothing on the page can sit
              above it, a custom cursor included, and no option moves it.
            </Item>
            <Item>
              Listeners are passive. The library never calls <C>preventDefault</C> and
              never captures the pointer, so your own handlers and drag libraries work as
              before.
            </Item>
            <Item>
              The canvas frees its memory when nothing is playing, and leaves the page
              when every binding stops.
            </Item>
            <Item>
              A global budget caps how much can play at once. When it is full, the binding
              that asks for more gives up its own oldest effects first. Use <C>limit</C>{" "}
              to cap one binding.
            </Item>
            <Item>
              Importing the library on the server is safe. It does nothing until it runs
              in a browser.
            </Item>
          </List>
        </DocSection>

        <DocSection id="agents" title="AI agents">
          <P>
            The {NAME} skill teaches a coding agent the API, the effects and the triggers.
            Add it from GitHub with the skills CLI, or through the registry.
          </P>
          <CodeBlock code={SKILL} label="Terminal" />
          <P>
            <a href="/llms.txt" className={LINK}>
              /llms.txt
            </a>{" "}
            is this whole reference as plain text: the install steps, the import paths,
            every trigger, effect and option.
          </P>
          <P>
            Read it first on{" "}
            <a
              href={`${GITHUB_URL}/blob/main/skills/poofy/SKILL.md`}
              target="_blank"
              rel="noreferrer"
              className={LINK}
            >
              GitHub
            </a>
            .
          </P>
        </DocSection>
      </article>
    </div>
  );
}
