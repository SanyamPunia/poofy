import { llmsText } from "@/lib/llms";

// A folder named `llms.txt` is how the App Router serves a dotted path.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsText(), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
