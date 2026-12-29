import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/effects/confetti.ts",
    "src/effects/ripple.ts",
    "src/effects/sparkle.ts",
    "src/effects/pop.ts",
    "src/effects/trail.ts",
    "src/effects/charge.ts",
    "src/effects/poof.ts",
    "src/effects/burst.ts",
    "src/effects/hearts.ts",
    "src/effects/bubbles.ts",
  ],
  format: ["esm"],
  // Effects import one shared core chunk, so the core is never duplicated.
  splitting: true,
  treeshake: true,
  minify: true,
  clean: true,
  target: "es2022",
});
