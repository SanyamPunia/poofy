"use client";

import { CaretDownIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { TextMorph } from "torph/react";
import { cn } from "@/lib/utils";

export interface NavGroup {
  title: string;
  items: { id: string; label: string }[];
}

/** A section is the one being read once its top passes this share of the viewport. */
const READ_LINE = 0.3;

/** Follows the section in view, so its link stays highlighted while reading. */
function useActiveSection(ids: readonly string[]): [string, (id: string) => void] {
  const [active, setActive] = useState(ids[0] ?? "");
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = ids[0] ?? "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * READ_LINE)
          current = id;
      }
      // The last sections may never reach the line on a tall screen.
      setActive(atBottom ? (ids[ids.length - 1] ?? current) : current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);
  return [active, setActive];
}

const INPUT = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/**
 * True once the reader has used the page. A reload restores the scroll
 * position after the first paint, and the active section changes then. That
 * change is not the reader's, so the fill moves to it without sliding.
 */
function useReaderMoved(): boolean {
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (moved) return;
    const on = () => setMoved(true);
    for (const type of INPUT) window.addEventListener(type, on, { passive: true });
    return () => {
      for (const type of INPUT) window.removeEventListener(type, on);
    };
  }, [moved]);
  return moved;
}

/** The sidebar. Plain anchors, so every section has a link. */
export function DocsNav({
  groups,
  className,
}: {
  groups: readonly NavGroup[];
  className?: string;
}) {
  const [ids] = useState(() => groups.flatMap((g) => g.items.map((i) => i.id)));
  const [active, setActive] = useActiveSection(ids);
  const moved = useReaderMoved();
  return (
    <nav aria-label="Docs" className={cn("flex flex-col gap-6", className)}>
      {groups.map((g) => (
        <div key={g.title} className="flex flex-col gap-1">
          <p className="px-3 pb-1 font-display text-tiny font-medium text-ink-muted">
            {g.title}
          </p>
          {g.items.map((item) => {
            const on = item.id === active;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={on ? "location" : undefined}
                data-cuelume-select=""
                onClick={() => setActive(item.id)}
                // The hover fill stays on the chosen item, so a clicked item
                // keeps its background while the sliding fill travels to it.
                className={cn(
                  "focus-ring relative rounded-full px-3 py-1.5 font-display text-small transition-all duration-150 hover:bg-surface active:scale-[0.98]",
                  on ? "text-ink" : "text-ink-secondary hover:text-ink",
                )}
              >
                {on ? (
                  // Only the fill moves. The label never sits in a layout animation.
                  <motion.span
                    layoutId={moved ? "docs-nav-active" : undefined}
                    aria-hidden="true"
                    className="absolute inset-0 z-1 rounded-full bg-surface ring-1 ring-stroke"
                    style={{ borderRadius: 9999 }}
                    transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                  />
                ) : null}
                {/* The fill (z-1) slides under every label (z-2) it passes. */}
                <span className="relative z-2">{item.label}</span>
              </a>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

/**
 * The docs menu below the sidebar's breakpoint: a bar under the header that
 * names the section being read and opens the full list.
 */
export function DocsJump({ groups }: { groups: readonly NavGroup[] }) {
  const [ids] = useState(() => groups.flatMap((g) => g.items.map((i) => i.id)));
  const [active, setActive] = useActiveSection(ids);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const label = groups.flatMap((g) => g.items).find((i) => i.id === active)?.label ?? "";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="sticky top-16 z-30 -mx-5 px-5 py-2 before:absolute before:inset-x-0 before:-top-16 before:bottom-0 before:-z-1 before:bg-bg sm:-mx-8 sm:px-8 lg:hidden"
    >
      {/* The fill runs up behind the header. The header's tint fades out at
          its bottom edge, and without it the page showed through there. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="docs-jump-list"
        onClick={() => setOpen((o) => !o)}
        data-cuelume-select=""
        className="focus-ring flex h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-full bg-raised pr-3 pl-4 ring-1 ring-stroke transition-all duration-200 hover:ring-stroke-strong active:scale-[0.98] aria-expanded:ring-stroke-strong"
      >
        {/* No ellipsis on the label: torph changes its width while it
            morphs, and \`truncate\` showed "..." mid-morph. Every label fits
            at 320px, and the row clips as a fallback. */}
        <span className="flex min-w-0 items-center gap-2 overflow-hidden font-display text-small">
          <span className="text-ink-muted">On this page</span>
          <span
            aria-hidden="true"
            className="inline-block size-1 shrink-0 rounded-full bg-stroke-strong"
          />
          <TextMorph as="span" className="align-baseline! whitespace-nowrap text-ink">
            {label}
          </TextMorph>
        </span>
        <CaretDownIcon
          weight="bold"
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-ink-muted transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.nav
            id="docs-jump-list"
            aria-label="Docs"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-x-5 top-full mt-1 origin-top overflow-hidden rounded-3xl bg-raised p-1.5 shadow-soft ring-1 ring-stroke sm:inset-x-8"
          >
            {/* The list scrolls inside the frame's padding, so the scrollbar
                stays clear of the rounded corners. overscroll-contain keeps a
                scroll that reaches the end from moving the page. */}
            <div className="scrollbar-thin flex max-h-[min(70svh,28rem)] flex-col gap-4 overflow-y-auto overscroll-contain p-1.5">
              {groups.map((g) => (
                <div key={g.title} className="flex flex-col gap-0.5">
                  <p className="px-3 pb-1 font-display text-tiny font-medium text-ink-muted">
                    {g.title}
                  </p>
                  {g.items.map((item) => {
                    const on = item.id === active;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        aria-current={on ? "location" : undefined}
                        data-cuelume-select=""
                        onClick={() => {
                          setActive(item.id);
                          setOpen(false);
                        }}
                        className={cn(
                          "focus-ring rounded-full px-3 py-2 font-display text-small transition-all duration-150 active:scale-[0.98]",
                          on
                            ? "bg-surface text-ink"
                            : "text-ink-secondary hover:bg-surface hover:text-ink",
                        )}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
