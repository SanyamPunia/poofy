import { GITHUB_URL, INSTALL, NAME, SITE_URL } from "./constants";
import { EFFECTS } from "./effects";
import { FOLLOWERS } from "./followers";
import { CONFIG_DOCS, FOLLOWER_OPTION_DOCS, OPTION_DOCS, SKIP_DOCS } from "./options";
import { FIRE, FIRE_REACT, IMPORT, snippet } from "./snippet";
import { TRIGGERS } from "./triggers";

const fence = (lang: string, code: string) => `\`\`\`${lang}\n${code}\n\`\`\``;

const table = (head: readonly string[], rows: readonly (readonly string[])[]) =>
  [
    `| ${head.join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map((c) => c.replaceAll("|", "\\|")).join(" | ")} |`),
  ].join("\n");

/**
 * The whole reference as Markdown, for an agent that has only the site's URL.
 * It reads the same registries the docs page renders, so the two cannot
 * drift. `/llms.txt` and `/docs.md` both serve it.
 */
export function llmsText(): string {
  const effects = EFFECTS.map((entry) => {
    const docs = OPTION_DOCS[entry.name];
    const defaults = entry.effect.defaults as Record<string, unknown>;
    return [
      `### ${entry.name}`,
      `${entry.blurb} It is a ${entry.effect.kind}, and reads best on \`${entry.trigger}\`. Registry item: ${SITE_URL}/r/${entry.name}.json`,
      fence("js", `import { ${entry.name} } from "${IMPORT.effect(entry.name)}";`),
      table(
        ["Option", "Default", "What it does"],
        Object.keys(docs).map((key) => [
          key,
          `\`${JSON.stringify(defaults[key])}\``,
          docs[key] ?? "",
        ]),
      ),
    ].join("\n\n");
  });

  const followers = FOLLOWERS.map((entry) => {
    const docs = FOLLOWER_OPTION_DOCS[entry.name];
    const defaults = entry.effect.defaults as Record<string, unknown>;
    return [
      `### ${entry.name}`,
      `${entry.blurb} Registry item: ${SITE_URL}/r/${entry.name}.json`,
      fence(
        "js",
        `import { ${entry.name} } from "${IMPORT.follower(entry.name)}";\n\npoofy(${entry.name}, { on: "follow" });`,
      ),
      table(
        ["Option", "Default", "What it does"],
        Object.keys(docs).map((key) => [
          key,
          `\`${JSON.stringify(defaults[key])}\``,
          docs[key] ?? "",
        ]),
      ),
    ].join("\n\n");
  });

  return `${[
    `# ${NAME}`,
    `> ${NAME} plays a small canvas effect at the pointer on a pointer interaction. The developer picks the effect and the trigger. Plain JavaScript or React. MIT license.`,
    "## Install",
    `${NAME} is not on npm. The shadcn CLI copies the source into the project's \`lib\` folder. Each effect is one item and brings the core with it.`,
    fence(
      "bash",
      `${INSTALL}\n# React hook\nnpx shadcn@latest add ${SITE_URL}/r/use-poofy.json`,
    ),
    [
      "- The CLI needs a `components.json` in the project. Without one it stops at a question, installs nothing and still exits 0. Run `npx shadcn@latest init` first.",
      `- To install by hand, copy \`packages/poofy/src\` from ${GITHUB_URL} into \`lib/poofy\`. The files import each other by relative path. The registry items at \`/r/<name>.json\` also hold each file's content and target path.`,
      "- The source is formatted at 90 columns. Run the project's formatter over `lib/poofy` if the project checks formatting.",
      `- Imports use the project alias: \`${IMPORT.core}\`, \`${IMPORT.effect("<name>")}\` and \`${IMPORT.hook}\`. The package names \`poofy\` and \`@poofy/react\` do not resolve.`,
      `- Every registry item: ${SITE_URL}/r/registry.json`,
    ].join("\n"),
    "## Use",
    fence(
      "js",
      `${snippet("confetti", "click")}\n// poofy() returns a function that removes the binding.`,
    ),
    fence("tsx", snippet("sparkle", "click", {}, "react")),
    "With no `target`, the whole page is bound. Keep the effect object at module scope in React.",
    "## Config",
    table(
      ["Field", "What it does"],
      [
        ["on", CONFIG_DOCS.on],
        ["target", CONFIG_DOCS.target],
        ["options", "Overrides for the effect's defaults."],
        ["pointerTypes", CONFIG_DOCS.pointerTypes],
        ["filter", CONFIG_DOCS.filter],
        ["skip", CONFIG_DOCS.skip],
        ["limit", CONFIG_DOCS.limit],
      ],
    ),
    `To keep effects off links, buttons and form fields: \`filter: (event) => !event.target.closest(CONTROLS)\`, with \`CONTROLS\` from \`${IMPORT.core}\`.`,
    "## Triggers",
    table(
      ["Trigger", "Kind", "When it plays"],
      TRIGGERS.map((t) => [t.name, t.kind, t.blurb]),
    ),
    "`click` plays the first click of a fast run at one spot and skips the rest. For an effect on every press, use `down`.",
    "## Default skips",
    "An effect does not play in these cases. Turn one off with `skip`, for example `skip: { selection: false }`.",
    table(
      ["Rule", "Skips when"],
      (Object.keys(SKIP_DOCS) as (keyof typeof SKIP_DOCS)[]).map((k) => [
        k,
        SKIP_DOCS[k],
      ]),
    ),
    "A double click on text selects a word. While that selection exists, the `selection` rule skips every click on the page.",
    "## Effects",
    "Colors accept any CSS color, including `var(--x)` and `currentColor`.",
    ...effects,
    "## Followers",
    "A follower is not an effect. It stays with the pointer from the first move over the target until the pointer leaves, through any pause, and it moves with simple physics: it lags, swings and settles. A follower runs only on `follow`, and the binding ignores it on any other trigger. `follow` also takes streams, and ignores bursts. It never starts on touch.",
    ...followers,
    "## Fire from code",
    "`fire(effect, at, config?)` plays an effect once from code, with no pointer event: after a save, a copy or a payment. `at` is an element, which plays from its center and resolves `currentColor` and `var(--x)` against it, or `{ x, y }` in viewport pixels. `config` takes `options` and `skip`, where only `reducedMotion` and `forcedColors` apply. A stream gets one point and ends. A follower is ignored. It returns a function that removes the effect at once.",
    fence("js", FIRE),
    fence("tsx", FIRE_REACT),
    "## How it behaves",
    [
      "- All effects share one canvas in the browser's top layer. Nothing on the page can sit above it, a custom cursor included, and no option moves it.",
      "- Listeners are passive. The library never calls `preventDefault` and never captures the pointer.",
      "- Importing the library on the server is safe. `poofy()` does nothing until it runs in a browser.",
      "- It has no rule for automated browsers. Skip the binding yourself under `navigator.webdriver` if recordings must stay clean.",
      "- The core plus one effect is about 6 KB gzipped, and each extra effect adds under 1 KB. The numbers are the size-limit budgets in `packages/poofy/.size-limit.json`. The core holds every trigger.",
    ].join("\n"),
    "## Links",
    [
      `- Docs: ${SITE_URL}/docs`,
      `- Playground: ${SITE_URL}/playground`,
      `- Source: ${GITHUB_URL}`,
      `- Agent skill: ${GITHUB_URL}/blob/main/skills/poofy/SKILL.md, or \`npx shadcn@latest add ${SITE_URL}/r/skill.json\``,
    ].join("\n"),
  ].join("\n\n")}\n`;
}
