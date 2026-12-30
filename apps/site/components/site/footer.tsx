import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { InstallPill } from "@/components/ui/install-pill";
import { AUTHOR_URL, GITHUB_URL, PAGE_WIDTH } from "@/lib/constants";
import { FEATURED } from "@/lib/effects";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { Mark } from "./marks";

interface FooterLink {
  href: string;
  label: string;
  external?: boolean;
}

const GROUPS: readonly { title: string; links: readonly FooterLink[] }[] = [
  {
    title: "Site",
    links: [
      { href: "/#effects", label: "Effects" },
      { href: "/playground", label: "Playground" },
      { href: "/docs", label: "Docs" },
    ],
  },
  {
    title: "Docs",
    links: [
      { href: "/docs#quick-start", label: "Quick start" },
      { href: "/docs#react", label: "React" },
      { href: "/docs#custom", label: "Custom effects" },
    ],
  },
  {
    title: "Code",
    links: [{ href: GITHUB_URL, label: "GitHub", external: true }],
  },
];

const LINK =
  "focus-ring -mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-small text-ink-secondary transition-all duration-150 hover:text-ink active:scale-[0.98]";

function FooterLinkItem({ link }: { link: FooterLink }) {
  if (link.external)
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noreferrer"
        className={LINK}
        data-cuelume-navigate="select"
      >
        {link.label}
        <ArrowUpRightIcon weight="bold" className="size-3.5" aria-hidden="true" />
      </a>
    );
  return (
    <a href={link.href} className={LINK} data-cuelume-navigate="select">
      {link.label}
    </a>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-stroke sm:mt-24 border-t bg-surface/40">
      <div className={cn(PAGE_WIDTH, "flex flex-col gap-8 py-10 sm:gap-12 sm:py-14")}>
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="flex max-w-xs flex-col items-start gap-4">
            <Logo />
            <p className="text-body text-ink-secondary">
              Small canvas effects for every pointer moment. Plain JavaScript or React.
            </p>
            <InstallPill />
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-wrap justify-between gap-4 sm:gap-12"
          >
            {GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-3">
                <h2 className="font-display text-small font-semibold text-ink">
                  {group.title}
                </h2>
                <ul className="flex flex-col gap-1.5">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <FooterLinkItem link={link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex flex-col-reverse items-center justify-between gap-4 border-stroke border-t pt-6 sm:flex-row">
          <p className="text-small text-ink-muted">
            Built by{" "}
            <a
              href={AUTHOR_URL}
              target="_blank"
              rel="noreferrer"
              className="focus-ring rounded-sm text-ink-secondary underline decoration-stroke-strong underline-offset-4 transition-all duration-150 hover:text-ink hover:decoration-ink"
            >
              sanyam.sh
            </a>
          </p>
          <ul aria-hidden="true" className="flex items-center gap-1">
            {FEATURED.map((e) => (
              <li key={e.name}>
                <Mark name={e.name} className="size-6" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
