import { GithubLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { ButtonLink } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { GITHUB_URL, PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { SoundToggle } from "./sound-toggle";

const LINKS = [
  { href: "/#effects", label: "Effects", mark: "sparkles" },
  { href: "/playground", label: "Playground", mark: "gamepad" },
  { href: "/docs", label: "Docs", mark: "book" },
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-md">
      <div className={cn(PAGE_WIDTH, "flex h-16 items-center justify-between gap-4")}>
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1">
          <div className="hidden items-center gap-1 sm:flex">
            {LINKS.map((link) => (
              <ButtonLink key={link.href} href={link.href} variant="ghost" size="sm">
                {link.label}
              </ButtonLink>
            ))}
            <span aria-hidden="true" className="mx-1 h-4 w-px bg-stroke" />
            <Tooltip label="GitHub" side="bottom">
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
          </div>
          <SoundToggle />
          <MobileMenu links={LINKS} />
        </nav>
      </div>
    </header>
  );
}
