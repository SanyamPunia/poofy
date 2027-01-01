// Builds the shadcn registry into apps/site/public/r from the library source,
// so the served items can never drift from the code. Runs before next build.
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "packages/poofy/src");
const OUT = join(ROOT, "apps/site/public/r");
// REGISTRY_SITE points the dependency links at a local server for testing.
const SITE = process.env.REGISTRY_SITE ?? "https://poofy.sanyam.sh";
const SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
const CORE = `${SITE}/r/poofy.json`;

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

// Files land under the user's lib folder at lib/poofy/..., keeping the
// source layout, so the library's relative imports still resolve.
const libFile = (path) => ({
  path: `poofy/${relative(SRC, path)}`,
  type: "registry:lib",
  target: `@lib/poofy/${relative(SRC, path)}`,
  content: readFileSync(path, "utf8"),
});

const items = [];

items.push({
  name: "poofy",
  type: "registry:lib",
  title: "poofy core",
  description: "The poofy engine: one canvas, the scheduler, every trigger and poofy().",
  files: [join(SRC, "index.ts"), ...walk(join(SRC, "core"))].map(libFile),
});

const effects = readdirSync(join(SRC, "effects")).filter(
  (f) => f.endsWith(".ts") && !f.endsWith("-motion.ts"),
);
for (const file of effects) {
  const name = file.replace(/\.ts$/, "");
  const motion = join(SRC, "effects", `${name}-motion.ts`);
  const files = [join(SRC, "effects", file)];
  if (readdirSync(join(SRC, "effects")).includes(`${name}-motion.ts`)) files.push(motion);
  items.push({
    name,
    type: "registry:lib",
    title: name,
    description: `The ${name} effect for poofy.`,
    registryDependencies: [CORE],
    files: files.map(libFile),
  });
}

// Followers live in their own folder and share its spring helpers.
const FOLLOWERS = join(SRC, "effects/followers");
const shared = join(FOLLOWERS, "spring.ts");
for (const file of readdirSync(FOLLOWERS).filter((f) => f !== "spring.ts")) {
  const name = file.replace(/\.ts$/, "");
  items.push({
    name,
    type: "registry:lib",
    title: name,
    description: `The ${name} follower for poofy.`,
    registryDependencies: [CORE],
    files: [join(FOLLOWERS, file), shared].map(libFile),
  });
}

// The hook imports the package by name. From the registry it imports the
// copy in the user's lib folder instead.
const hook = readFileSync(join(ROOT, "packages/react/src/index.ts"), "utf8").replace(
  /from "poofy";/,
  'from "@/lib/poofy";',
);
items.push({
  name: "use-poofy",
  type: "registry:hook",
  title: "usePoofy",
  description: "The React hook: returns a ref that plays an effect on the element.",
  dependencies: ["react"],
  registryDependencies: [CORE],
  files: [
    {
      path: "poofy/use-poofy.ts",
      type: "registry:hook",
      target: "@hooks/use-poofy.ts",
      content: `"use client";\n\n${hook}`,
    },
  ],
});

const skill = join(ROOT, "skills/poofy/SKILL.md");
items.push({
  name: "skill",
  type: "registry:file",
  title: "poofy agent skill",
  description: "Teaches a coding agent the poofy API, its effects and triggers.",
  files: [
    {
      path: "skills/poofy/SKILL.md",
      type: "registry:file",
      target: "~/.claude/skills/poofy/SKILL.md",
      content: readFileSync(skill, "utf8"),
    },
  ],
});

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const item of items) {
  writeFileSync(
    join(OUT, `${item.name}.json`),
    `${JSON.stringify({ $schema: SCHEMA, ...item }, null, 2)}\n`,
  );
}
writeFileSync(
  join(OUT, "registry.json"),
  `${JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "poofy",
      homepage: SITE,
      items: items.map(({ files, ...rest }) => ({
        ...rest,
        files: files.map(({ content, ...f }) => f),
      })),
    },
    null,
    2,
  )}\n`,
);
console.log(`registry: ${items.length} items in ${relative(ROOT, OUT)}`);
