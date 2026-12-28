import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  external: ["react", "poofy"],
  // esbuild drops module-level directives, so the banner puts it back.
  banner: { js: '"use client";' },
  minify: true,
  clean: true,
  target: "es2022",
});
