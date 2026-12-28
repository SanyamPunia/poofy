import { PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-24 border-stroke border-t">
      <div
        className={cn(
          PAGE_WIDTH,
          "flex flex-col items-center justify-between gap-3 py-8 sm:flex-row",
        )}
      >
        <Logo />
        <p className="text-small text-ink-muted">
          Pointer effects for the web. MIT licensed.
        </p>
      </div>
    </footer>
  );
}
