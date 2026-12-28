import { ButtonLink } from "@/components/ui/button";
import { PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { SoundToggle } from "./sound-toggle";

// Effects is a section of the home page, so phones drop it to keep the bar on one line.
const LINKS = [
  { href: "/#effects", label: "Effects", wide: true },
  { href: "/playground", label: "Playground" },
  { href: "/docs", label: "Docs" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-md">
      <div className={cn(PAGE_WIDTH, "flex h-16 items-center justify-between gap-4")}>
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1">
          {LINKS.map((link) => (
            <ButtonLink
              key={link.href}
              href={link.href}
              variant="ghost"
              size="sm"
              className={link.wide ? "max-sm:hidden" : undefined}
            >
              {link.label}
            </ButtonLink>
          ))}
          <span aria-hidden="true" className="mx-1 h-4 w-px bg-stroke" />
          <SoundToggle />
        </nav>
      </div>
    </header>
  );
}
