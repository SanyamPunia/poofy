import type { Metadata } from "next";
import Link from "next/link";
import { CopyPage } from "@/components/docs/copy-page";
import { DocsJump, DocsNav, type NavGroup } from "@/components/docs/docs-nav";
import { EffectTry } from "@/components/docs/effect-try";
import { C, DocSection, Item, List, P, RefTable, SubHead } from "@/components/docs/prose";
import { Mark } from "@/components/site/marks";
import { CodeBlock } from "@/components/ui/code-block";
import { InstallPill } from "@/components/ui/install-pill";
import { GITHUB_URL, NAME, PAGE_WIDTH, SITE_URL } from "@/lib/constants";
import { EFFECTS } from "@/lib/effects";
import { CONFIG_DOCS, OPTION_DOCS, SKIP_DOCS } from "@/lib/options";
import { snippet } from "@/lib/snippet";
import { TRIGGERS } from "@/lib/triggers";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Docs",
  description: `How to install ${NAME}, bind an effect to a trigger, use it from React and write your own effect.`,
};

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
      { id: "skips", label: "Default skips" },
      { id: "stop", label: "Stopping" },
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

const FILTERED = `import { poofy, CONTROLS } from "poofy";
import { ripple } from "poofy/ripple";

// Ripples on cards, but not on the buttons inside them.
poofy(ripple, {
  on: ["down", "enter"],
  target: ".card",
  filter: (event) => !event.target.closest(CONTROLS),
  options: { radius: 40, color: "var(--brand)" },
});`;

const REACT_PAGE = `import { usePoofy } from "@poofy/react";
import { trail } from "poofy/trail";

export function PageTrail() {
  // "body", not window: this component also renders on the server,
  // where window does not exist.
  usePoofy(trail, { on: "move", target: "body" });
  return null;
}`;

const STOP = `const stop = poofy(confetti, { on: "click" });

stop(); // Removes the listeners. Live bursts finish on their own.
stop({ immediate: true }); // Also clears this binding's live effects.`;

const CUSTOM = `import { poofy, defineEffect } from "poofy";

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

export default function DocsPage() {
  return (
    <div className={cn(PAGE_WIDTH, "flex justify-center gap-12 pt-3 lg:pt-12")}>
      <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] w-48 shrink-0 self-start overflow-y-auto lg:block">
        <DocsNav groups={GROUPS} />
      </aside>

      <article className="flex min-w-0 max-w-3xl flex-1 flex-col gap-8 sm:gap-12 lg:gap-16">
        <DocsJump groups={GROUPS} />
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <h1 className="font-display text-display font-semibold text-ink">Docs</h1>
            <CopyPage />
          </div>
          <p className="text-pretty text-body text-ink-secondary sm:text-lead">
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
            Imports then use your own alias: <C>@/lib/poofy</C>,{" "}
            <C>@/lib/poofy/effects/confetti</C> and <C>@/hooks/use-poofy</C>.
          </P>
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
              The package starts with <C>&quot;use client&quot;</C>, so it works inside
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
                "Overrides for the effect's defaults. See each effect below.",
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
            burst effect on a gesture plays at every step.
          </P>
          <RefTable
            head={["Trigger", "Kind", "When it plays"]}
            rows={TRIGGERS.map((t) => [t.name, t.kind, t.blurb] as const)}
          />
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
                  <span className="inline-flex items-center gap-2">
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
                    className="focus-ring rounded-sm text-ink underline decoration-stroke-strong underline-offset-4 transition-all duration-150 hover:decoration-ink"
                  >
                    Tune it in the playground
                  </Link>
                  .
                </P>
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
                  <CodeBlock
                    className="grid grid-cols-1 grid-rows-[auto_1fr] items-center"
                    code={`import { ${entry.name} } from "poofy/${entry.name}";`}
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
        </DocSection>

        <DocSection id="stop" title="Stopping">
          <P>
            <C>poofy</C> returns a function that removes the binding. In React, unmounting
            does this for you.
          </P>
          <CodeBlock code={STOP} />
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
            Read it first on{" "}
            <a
              href={`${GITHUB_URL}/blob/main/skills/poofy/SKILL.md`}
              target="_blank"
              rel="noreferrer"
              className="focus-ring rounded-sm text-ink underline decoration-stroke-strong underline-offset-4 transition-all duration-150 hover:decoration-ink"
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
