import { llmsText } from "@/lib/llms";

// The docs as Markdown, for a reader that asks for `/docs.md`.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsText(), {
    headers: { "content-type": "text/markdown; charset=utf-8" },
  });
}
