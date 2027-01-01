"use client";

import { ArrowUpRightIcon, GithubLogoIcon, ListIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { buttonClass } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { GITHUB_URL } from "@/lib/constants";
import { Logo } from "./logo";

const MS = 220;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

/** No slide when the reader asks for less motion. */
function duration(): number {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : MS;
}

/**
 * The phone menu: a button in the header that opens a full-screen sheet,
 * sliding in from the right.
 * A native modal `<dialog>` gives the focus trap, Escape and the top layer.
 * The slide runs on the Web Animations API, because WebKit does not animate
 * a dialog's entry and exit through CSS `@starting-style`.
 */
export function MobileNav({
  links,
}: {
  links: readonly { href: string; label: string }[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const pathname = usePathname();

  const open = () => {
    const d = dialog.current;
    if (!d || d.open) return;
    d.showModal();
    // The panel takes the first focus, so opening does not ring the logo.
    // preventScroll and the clip: while the panel starts off to the right, a
    // plain focus() would scroll the dialog sideways to show it.
    panel.current?.focus({ preventScroll: true });
    const ms = duration();
    const slide = panel.current?.animate(
      { transform: ["translateX(100%)", "translateX(0)"] },
      { duration: ms, easing: EASE },
    );
    // Once the sheet covers the screen, hide the page under it. iOS Safari
    // does not paint fixed or top-layer boxes under its bottom toolbar, so
    // the page showed there below the sheet. See globals.css.
    const cover = () => {
      if (d.open && !closing.current) document.documentElement.dataset.menuOpen = "";
    };
    if (slide) slide.finished.then(cover, cover);
    else cover();
  };

  const close = () => {
    const d = dialog.current;
    if (!d?.open || closing.current) return;
    closing.current = true;
    delete document.documentElement.dataset.menuOpen;
    const ms = duration();
    const slide = panel.current?.animate(
      { transform: ["translateX(0)", "translateX(100%)"] },
      { duration: ms, easing: EASE, fill: "forwards" },
    );
    const done = () => {
      d.close();
      for (const a of panel.current?.getAnimations() ?? []) a.cancel();
      closing.current = false;
    };
    if (slide) slide.finished.then(done, done);
    else done();
  };

  // Any navigation closes the sheet, the logo included. Links to a section of
  // the same page do not change the path, so they also close on click.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on a path change only.
  useEffect(() => {
    close();
  }, [pathname]);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.menuOpen;
    },
    [],
  );

  return (
    <>
      <Tooltip label="Menu" side="bottom" className="sm:hidden">
        <button
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={open}
          className={buttonClass("ghost", "icon")}
          data-cuelume-tap="select"
        >
          <ListIcon weight="bold" className="size-4" aria-hidden="true" />
        </button>
      </Tooltip>

      <dialog
        ref={dialog}
        aria-label="Menu"
        // Escape fires `cancel`. Close through the exit slide instead.
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        // The sheet is as tall as the largest viewport, so its fill runs
        // under Safari's bottom toolbar. At 100% it stopped above the toolbar
        // and the page showed through there. The column inside follows the
        // visible height, so the GitHub link stays above the toolbar.
        className="m-0 h-lvh max-h-none w-full max-w-none overflow-clip bg-transparent p-0 text-ink backdrop:bg-transparent"
      >
        <div
          ref={panel}
          tabIndex={-1}
          className="absolute inset-x-0 top-0 h-lvh bg-bg outline-none"
        >
          <div className="flex h-dvh flex-col gap-6 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="flex h-8 items-center justify-between">
              <Logo />
              <button
                type="button"
                aria-label="Close menu"
                onClick={close}
                className={buttonClass("ghost", "icon")}
                data-cuelume-tap="select"
              >
                <XIcon weight="bold" className="size-4" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Site" className="flex flex-col gap-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  aria-current={pathname === link.href ? "page" : undefined}
                  data-cuelume-navigate="select"
                  className="focus-ring flex h-12 cursor-pointer items-center rounded-2xl px-3 font-display text-lead font-medium text-ink-secondary transition-all duration-200 hover:bg-surface hover:text-ink active:scale-[0.98] aria-[current=page]:bg-surface aria-[current=page]:text-ink"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              data-cuelume-navigate="select"
              className="focus-ring mt-auto flex h-12 cursor-pointer items-center gap-2 rounded-2xl bg-surface px-3 font-display text-body font-medium text-ink transition-all duration-200 hover:bg-surface-hover active:scale-[0.98]"
            >
              <GithubLogoIcon weight="bold" className="size-4" aria-hidden="true" />
              GitHub
              <ArrowUpRightIcon
                weight="bold"
                className="ml-auto size-4 text-ink-muted"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
