import { readFileSync } from "node:fs";

// Next.js needs the directive as the first statement, or the hook cannot run in a server tree.
const code = readFileSync(new URL("../dist/index.js", import.meta.url), "utf8");
if (!code.startsWith('"use client";')) {
  console.error('dist/index.js does not start with "use client"');
  process.exit(1);
}
console.log('"use client" present');
