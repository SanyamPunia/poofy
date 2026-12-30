"use client";

import { ArrowUpRightIcon, GithubLogoIcon, XIcon } from "@phosphor-icons/react";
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
import { MenuMark, type MenuMarkName } from "./menu-mark";

const MenuLink = motion.create(Link);
const ROW: Variants = {
  hidden: { opacity: 0, transform: "translateX(12px)" },
  show: { opacity: 1, transform: "translateX(0px)" },
};
const PRESS =
  "focus-ring flex items-center rounded-2xl transition-[scale,background-color] duration-100 hover:bg-surface active:bg-surface-hover motion-safe:active:scale-[0.98]";

// Two fixed bars. The header's icon buttons are 44px, so the sheet's close
// button can sit in the exact spot the menu button had.
const BAR = "col-start-1 row-start-1 h-0.5 w-5 rounded-full bg-current";
const ICON_BUTTON = "size-11 text-ink transition-[scale] duration-100";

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
          <span className="grid size-6 place-items-center" aria-hidden="true">
            <span className={BAR} style={{ transform: "translateY(-4px)" }} />
            <span
              className={BAR}
              style={{ transform: "translate(3px, 4px) scaleX(0.7)" }}
            />
          </span>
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
        {/* No title here, only the close button, in a strip as tall as the
            site header so it sits where the menu button was. */}
        <div className="flex h-16 shrink-0 items-center justify-end px-5">
          <SheetClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className={ICON_BUTTON}
              aria-label="Close menu"
            >
              <XIcon weight="bold" className="size-5" aria-hidden="true" />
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
                  pendingHref.current = href;
                  setOpen(false);
                }}
                className={cn(
                  PRESS,
                  "min-h-16 gap-4 px-3 font-display text-title font-semibold",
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
              "min-h-12 w-full gap-2 px-3 font-display text-body font-medium text-ink-secondary",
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
