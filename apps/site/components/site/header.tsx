import { GithubLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { ButtonLink } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { GITHUB_URL, PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { SoundToggle } from "./sound-toggle";

// Phones show the logo, the sound toggle and the menu. The links and GitHub
// move into the menu's sheet.
const LINKS = [
  { href: "/#effects", label: "Effects" },
  { href: "/playground", label: "Playground" },
  { href: "/docs", label: "Docs" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40">
      {/* The tint and blur run past the header and fade out through a mask,
          so content scrolling under it softens gradually instead of meeting
          a hard edge. The mask sits on the blurred layer itself: on a
          wrapper it cuts the layer off from the page behind and the blur
          goes. */}
      <div
        aria-hidden="true"
        className="-bottom-8 -z-1 pointer-events-none absolute inset-x-0 top-0 bg-bg/80 backdrop-blur-md mask-b-from-55%"
      />
      <div
        className={cn(
          PAGE_WIDTH,
          "flex h-16 items-center justify-between gap-2 sm:gap-4",
        )}
      >
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-0.5 sm:gap-1">
          {LINKS.map((link) => (
            <ButtonLink
              key={link.href}
              href={link.href}
              variant="ghost"
              size="sm"
              className="max-sm:hidden"
            >
              {link.label}
            </ButtonLink>
          ))}
          <span aria-hidden="true" className="mx-1 h-4 w-px bg-stroke max-sm:hidden" />
          <Tooltip label="GitHub" side="bottom" className="max-sm:hidden">
            <ButtonLink
              href={GITHUB_URL}
              external
              variant="ghost"
              size="icon"
              aria-label="GitHub"
            >
              <GithubLogoIcon weight="bold" className="size-4" aria-hidden="true" />
            </ButtonLink>
          </Tooltip>
          <SoundToggle />
          <MobileNav links={LINKS} />
        </nav>
      </div>
    </header>
  );
}
