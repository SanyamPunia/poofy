import type { Trigger } from "poofy";

/**
 * Where the installed source lives. The shadcn registry copies it into the
 * reader's project, so imports use their alias, not a package name. Every
 * code sample on the site reads these, so the samples match what installs.
 */
export const IMPORT = {
  core: "@/lib/poofy",
  hook: "@/hooks/use-poofy",
  effect: (name: string) => `@/lib/poofy/effects/${name}`,
  follower: (name: string) => `@/lib/poofy/effects/followers/${name}`,
} as const;

/** Formats an options object as a short JS literal, keys unquoted. */
function literal(options: Record<string, unknown>): string {
  const parts = Object.entries(options).map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  return parts.length ? `{ ${parts.join(", ")} }` : "";
}

/** The code a reader copies for one effect on one trigger. */
export function snippet(
  effect: string,
  trigger: Trigger,
  options: Record<string, unknown> = {},
  flavor: "js" | "react" = "js",
): string {
  const opts = literal(options);
  const config = opts ? `{ on: "${trigger}", options: ${opts} }` : `{ on: "${trigger}" }`;
  if (flavor === "react") {
    return [
      `import { usePoofy } from "${IMPORT.hook}";`,
      `import { ${effect} } from "${IMPORT.effect(effect)}";`,
      ``,
      `export function Button() {`,
      `  const ref = usePoofy(${effect}, ${config});`,
      `  return <button ref={ref}>Try me</button>;`,
      `}`,
    ].join("\n");
  }
  return [
    `import { poofy } from "${IMPORT.core}";`,
    `import { ${effect} } from "${IMPORT.effect(effect)}";`,
    ``,
    `poofy(${effect}, ${config});`,
  ].join("\n");
}
