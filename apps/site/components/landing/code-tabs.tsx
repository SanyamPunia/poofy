import { CodeBlock } from "@/components/ui/code-block";
import { snippet } from "@/lib/snippet";

/** The quick start, in either flavor, as tabs on one block. */
export function CodeTabs() {
  return (
    <CodeBlock
      className="w-full max-w-2xl"
      files={[
        { id: "js", label: "JavaScript", code: snippet("confetti", "click", {}, "js") },
        { id: "react", label: "React", code: snippet("confetti", "click", {}, "react") },
      ]}
    />
  );
}
