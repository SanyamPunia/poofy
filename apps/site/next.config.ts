import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // The workspace root, so Turbopack resolves the linked `poofy` packages.
    root: fileURLToPath(new URL("../..", import.meta.url)),
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
