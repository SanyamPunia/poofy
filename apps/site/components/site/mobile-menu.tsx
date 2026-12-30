"use client";

import { ArrowUpRightIcon, GithubLogoIcon } from "@phosphor-icons/react";
import { MotionConfig, motion, useReducedMotion, type Variants } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { EASE_OUT, Stagger } from "@/components/motion/stagger";
import { Button } from "@/components/ui/button";
import { GITHUB_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { LogoMark } from "./marks";
import { MenuMark, type MenuMarkName } from "./menu-mark";

const MenuLink = motion.create(Link);
const ENTER = { duration: 0.27, ease: EASE_OUT } as const;
const EXIT = { duration: 0.18, ease: [0.32, 0.14, 0.36, 1] } as const;
// Clear the labels before the moving edge cuts through them. Fade the backdrop last.
const EXIT_LABELS = { ...EXIT, opacity: { duration: 0.075, ease: "easeOut" } } as const;
const EXIT_FADE = { duration: EXIT.duration, ease: [0.56, 0, 0.78, 0.64] } as const;
const FADE = { hidden: { opacity: 0 }, show: { opacity: 1 } };
const ROW: Variants = {
  hidden: { opacity: 0, transform: "translateY(5px)" },
  show: { opacity: 1, transform: "translateY(0px)" },
};
const PRESS =
  "focus-ring flex items-center rounded-2xl transition-[scale] duration-100 hover:bg-surface active:bg-surface-hover motion-safe:active:scale-[0.98] motion-reduce:transform-none!";

// Reveal the paper from the button, keeping its type and drawings at full size.
const PAPER: Variants = {
  hidden: {
    // Keep the two bars visible at the center of the collapsed paper.
    clipPath: "inset(8px 14px calc(100% - 40px) calc(100% - 46px) round 28px)",
  },
  show: {
    clipPath: "inset(0px 0px calc(0% - 0px) calc(0% - 0px) round 28px)",
  },
};

// Rotate fixed bars instead of rewriting SVG geometry on every frame.
const GLYPH = "grid size-6 place-items-center text-ink";
const BAR = "col-start-1 row-start-1 h-0.5 w-5 rounded-full bg-current";
const TOP = "translateY(-4px) rotate(0deg)";
const BOTTOM = "translate(3px, 4px) rotate(0deg) scaleX(0.7)";

function CloseGlyph({ instant, open }: { instant: boolean; open: boolean }) {
  const transition = {
    duration: instant ? 0 : open ? 0.2 : 0.16,
    ease: [0.35, 0, 0.2, 1],
  } as const;
  return (
    <span className={GLYPH} aria-hidden="true">
      <motion.span
        className={BAR}
        transition={transition}
        variants={{
          hidden: { transform: TOP },
          show: { transform: "translateY(0px) rotate(45deg)" },
        }}
      />
      <motion.span
        className={BAR}
        transition={transition}
        variants={{
          hidden: { transform: BOTTOM },
          show: { transform: "translate(0px, 0px) rotate(-45deg) scaleX(1)" },
        }}
      />
    </span>
  );
}

interface MenuItem {
  href: string;
  label: string;
  mark: MenuMarkName;
}

export function MobileMenu({ links }: { links: readonly MenuItem[] }) {
  const router = useRouter();
  const pendingHref = useRef<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  // Skip rendering and hydrating the sheet on desktop and before the first tap.
  const [phase, setPhase] = useState<"idle" | "open" | "closed">("idle");
  const open = phase === "open";
  const [keyboard, setKeyboard] = useState(false);
  const reduce = useReducedMotion();
  const folding = !open && !keyboard && !reduce;
  const transition =
    keyboard || reduce
      ? { duration: keyboard ? 0 : 0.12, ease: EASE_OUT }
      : open
        ? ENTER
        : EXIT;

  useLayoutEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    sheet.current?.scrollTo(0, 0);

    // A rotation past the header breakpoint must also release the modal focus trap.
    const desktop = window.matchMedia("(min-width: 40rem)");
    const close = () => dialog.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open]);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="size-11 transition-[scale] duration-100 motion-reduce:active:scale-100 sm:hidden"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-controls={phase === "idle" ? undefined : "mobile-menu"}
        aria-expanded={open}
        onClick={(event) => {
          setKeyboard(event.detail === 0);
          setPhase("open");
        }}
      >
        <span className={GLYPH} aria-hidden="true">
          <span className={BAR} style={{ transform: TOP }} />
          <span className={BAR} style={{ transform: BOTTOM }} />
        </span>
      </Button>
      {phase !== "idle" && (
        <MotionConfig transition={transition}>
          {/* Clip so focusing the close button can't scroll the dialog past its entrance. */}
          <motion.dialog
            ref={dialog}
            id="mobile-menu"
            aria-label="Main menu"
            className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-clip bg-transparent p-0 text-ink backdrop:bg-transparent"
            initial="hidden"
            animate={open ? "show" : "hidden"}
            onCancel={(event) => {
              event.preventDefault();
              setPhase("closed");
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) setPhase("closed");
            }}
            onClose={() => {
              setPhase("closed");
              // Release the modal's scroll lock before navigating to the Effects anchor.
              const href = pendingHref.current;
              pendingHref.current = null;
              if (href) router.push(href);
            }}
          >
            {/* Fade only the backdrop so the moving bars stay fully opaque. */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black/30"
              variants={FADE}
              transition={folding ? EXIT_FADE : transition}
              onAnimationComplete={(variant) => {
                if (variant === "hidden" && !open) dialog.current?.close();
              }}
            />
            <div className="pointer-events-none absolute top-2 right-3 w-[min(100vw-3rem,21rem)] drop-shadow-xl">
              <motion.div
                ref={sheet}
                variants={reduce ? FADE : PAPER}
                className="pointer-events-auto max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain rounded-[28px] motion-reduce:[clip-path:none]!"
              >
                <div className="menu-paper rounded-[28px] bg-bg">
                  <div className="paper rounded-t-[28px] px-4 pb-5">
                    <div className="flex h-12 items-center justify-between pl-3">
                      <span className="flex items-center gap-1.5 font-display text-body font-semibold">
                        <LogoMark className="size-6 -rotate-6" />
                        Menu
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="-mr-2 size-11 transition-[scale] duration-100 motion-reduce:active:scale-100"
                        aria-label="Close menu"
                        onClick={() => setPhase("closed")}
                      >
                        <CloseGlyph open={open} instant={keyboard || !!reduce} />
                      </Button>
                    </div>
                    <Stagger
                      className="mt-4 flex flex-col gap-1"
                      delay={reduce || keyboard ? 0 : 0.03}
                      gap={reduce || keyboard ? 0 : 0.025}
                    >
                      {links.map(({ href, label, mark }) => (
                        <MenuLink
                          key={href}
                          href={href}
                          onNavigate={(event) => {
                            event.preventDefault();
                            if (!open) return;
                            pendingHref.current = href;
                            setPhase("closed");
                          }}
                          variants={ROW}
                          transition={folding ? EXIT_LABELS : transition}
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
                  </div>
                  <div className="mx-4 flex h-(--stub) items-center border-stroke-strong border-t-2 border-dashed">
                    <a
                      href={GITHUB_URL}
                      onClick={() => setPhase("closed")}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        PRESS,
                        "min-h-12 w-full gap-2 px-4 font-display text-body font-medium text-ink-secondary",
                      )}
                      data-cuelume-navigate="select"
                    >
                      <GithubLogoIcon
                        weight="fill"
                        className="size-5"
                        aria-hidden="true"
                      />
                      GitHub
                      <ArrowUpRightIcon
                        className="ml-auto size-4"
                        weight="bold"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.dialog>
        </MotionConfig>
      )}
    </>
  );
}
