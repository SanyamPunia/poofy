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

/** The `fire()` samples. The docs page and `/llms.txt` both show them. */
export const FIRE = `import { fire } from "${IMPORT.core}";
import { confetti } from "${IMPORT.effect("confetti")}";

const button = document.querySelector("#save");

button.addEventListener("click", async () => {
  await save();
  // From the button's center, far enough to clear its edges.
  fire(confetti, button, { options: { count: 28, maxDistance: 120 } });
});

fire(confetti, { x: 200, y: 120 }); // Or a point, in viewport pixels.`;

export const FIRE_REACT = `import type { MouseEvent } from "react";
import { fire } from "${IMPORT.core}";
import { pop } from "${IMPORT.effect("pop")}";

export function CopyButton({ text }: { text: string }) {
  const copy = async (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    await navigator.clipboard.writeText(text);
    fire(pop, button); // Takes the button's text color.
  };
  return <button onClick={copy}>Copy</button>;
}`;
