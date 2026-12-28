import { INSTALL } from "@/lib/constants";
import { CopyButton } from "./copy-button";

/** The install command in a pill, with a copy button. */
export function InstallPill() {
  return (
    <div className="inline-flex h-12 items-center gap-2 rounded-full bg-raised pr-2 pl-5 shadow-soft ring-1 ring-stroke">
      <code className="font-mono text-small text-ink-secondary">
        <span className="select-none text-ink-muted">$ </span>
        {INSTALL}
      </code>
      <CopyButton text={INSTALL} label="Copy install command" />
    </div>
  );
}
