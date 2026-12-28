"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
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
                className={cn(
                  "focus-ring relative rounded-full px-3 py-1.5 font-display text-small transition-all duration-150 active:scale-[0.98]",
                  on ? "text-ink" : "text-ink-secondary hover:bg-surface hover:text-ink",
                )}
              >
                {on ? (
                  // Only the fill moves. The label never sits in a layout animation.
                  <motion.span
                    layoutId="docs-nav-active"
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
