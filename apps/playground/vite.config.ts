import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const pkg = (path: string) =>
  fileURLToPath(new URL(`../../packages/${path}`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    // The playground runs against the library source, so edits show without a build.
    alias: [
      { find: /^poofy\/(.+)$/, replacement: pkg("poofy/src/effects/$1.ts") },
      { find: /^poofy$/, replacement: pkg("poofy/src/index.ts") },
      { find: /^@poofy\/react$/, replacement: pkg("react/src/index.ts") },
    ],
  },
  build: {
    rollupOptions: { input: { main: "index.html", react: "react.html" } },
  },
});
