"use client";

import {
  ArrowLineRightIcon,
  ArrowUpRightIcon,
  GithubLogoIcon,
  SidebarSimpleIcon,
} from "@phosphor-icons/react";
import { motion, type Variants } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Stagger } from "@/components/motion/stagger";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { GITHUB_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { MenuMark, type MenuMarkName } from "./menu-mark";

const MenuLink = motion.create(Link);
const ROW: Variants = {
  hidden: { opacity: 0, transform: "translateX(12px)" },
  show: { opacity: 1, transform: "translateX(0px)" },
};
// Rows pair `px-3` with `-mx-3`: the press highlight gets room, and the icons
// still line up with the logo.
const PRESS =
  "focus-ring flex items-center rounded-2xl transition-[scale,background-color] duration-100 hover:bg-surface active:bg-surface-hover motion-safe:active:scale-[0.98]";

// Both controls share a 44px target, so closing stays in the opening button's spot.
const ICON_BUTTON = "size-11 transition-[scale,color] duration-100";

interface MenuItem {
  href: string;
  label: string;
  mark: MenuMarkName;
}

export function MobileMenu({ links }: { links: readonly MenuItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // A link waits for the sheet to close, so the scroll lock is gone before
  // the page jumps to an anchor like /#effects.
  const pendingHref = useRef<string | null>(null);

  const leaveTo = (href: string) => {
    pendingHref.current = href;
    setOpen(false);
  };

  // Turning a phone past the header breakpoint hides the menu button, so
  // the sheet must not stay open behind the desktop nav.
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 40rem)");
    const close = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(ICON_BUTTON, "sm:hidden")}
          aria-label="Open menu"
        >
          <SidebarSimpleIcon
            mirrored
            weight="bold"
            className="size-5"
            aria-hidden="true"
          />
        </Button>
      </SheetTrigger>
      <SheetContent
        id="mobile-menu"
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        className="paper w-full gap-0 border-l-0 sm:max-w-none"
        onCloseAutoFocus={(event) => {
          const href = pendingHref.current;
          if (!href) return;
          pendingHref.current = null;
          event.preventDefault();
          router.push(href);
        }}
      >
        <SheetTitle className="sr-only">Main menu</SheetTitle>
        {/* A strip as tall as the site header, so the logo and the close button
            sit where the header's logo and menu button were. */}
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Logo
            onNavigate={(event) => {
              event.preventDefault();
              leaveTo("/");
            }}
          />
          <SheetClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className={ICON_BUTTON}
              aria-label="Close menu"
            >
              <ArrowLineRightIcon weight="bold" className="size-5" aria-hidden="true" />
            </Button>
          </SheetClose>
        </div>

        <nav
          aria-label="Mobile"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4"
        >
          <Stagger play="mount" className="flex flex-col gap-1" delay={0.06} gap={0.03}>
            {links.map(({ href, label, mark }) => (
              <MenuLink
                key={href}
                href={href}
                variants={ROW}
                onNavigate={(event) => {
                  event.preventDefault();
                  leaveTo(href);
                }}
                className={cn(
                  PRESS,
                  "-mx-3 min-h-16 gap-4 px-3 font-display text-title font-semibold",
                )}
                data-cuelume-navigate="select"
              >
                <MenuMark name={mark} />
                {label}
              </MenuLink>
            ))}
          </Stagger>
        </nav>

        <SheetFooter className="border-stroke border-t px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <a
            href={GITHUB_URL}
            onClick={() => setOpen(false)}
            target="_blank"
            rel="noreferrer"
            className={cn(
              PRESS,
              "-mx-3 min-h-12 gap-2 px-3 font-display text-body font-medium text-ink-secondary",
            )}
            data-cuelume-navigate="select"
          >
            <GithubLogoIcon weight="fill" className="size-5" aria-hidden="true" />
            GitHub
            <ArrowUpRightIcon
              className="ml-auto size-4"
              weight="bold"
              aria-hidden="true"
            />
          </a>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
