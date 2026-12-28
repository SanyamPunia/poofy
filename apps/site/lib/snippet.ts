import type { Trigger } from "poofy";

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
      `import { usePoofy } from "@poofy/react";`,
      `import { ${effect} } from "poofy/${effect}";`,
      ``,
      `export function Button() {`,
      `  const ref = usePoofy(${effect}, ${config});`,
      `  return <button ref={ref}>Try me</button>;`,
      `}`,
    ].join("\n");
  }
  return [
    `import { poofy } from "poofy";`,
    `import { ${effect} } from "poofy/${effect}";`,
    ``,
    `poofy(${effect}, ${config});`,
  ].join("\n");
}
