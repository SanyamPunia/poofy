import { INSTALL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

/** The install command in a pill, with a copy button. `shimmer` is for the hero. */
export function InstallPill({
  className,
  shimmer,
}: {
  className?: string;
  shimmer?: boolean;
}) {
  return (
    <div
      data-code-lang="Terminal"
      data-code={INSTALL}
      className={cn(
        "inline-flex h-12 max-w-full min-w-0 items-center gap-2 rounded-full bg-raised pr-2 pl-5 shadow-soft ring-1 ring-stroke",
        className,
      )}
    >
      <code className="min-w-0 truncate font-mono text-small text-ink-secondary">
        <span className="select-none text-ink-muted">$ </span>
        {INSTALL}
      </code>
      <CopyButton
        text={INSTALL}
        label="Copy install command"
        side="top-end"
        shimmer={shimmer}
      />
    </div>
  );
}
