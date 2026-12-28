import { fileURLToPath } from "node:url";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const src = (path: string) =>
  fileURLToPath(new URL(`../poofy/src/${path}`, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^poofy\/(.+)$/, replacement: src("effects/$1.ts") },
      { find: /^poofy$/, replacement: src("index.ts") },
    ],
  },
  test: {
    include: ["test/**/*.test.tsx"],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }, { browser: "firefox" }, { browser: "webkit" }],
    },
  },
});
