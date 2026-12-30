import type { Icon } from "@phosphor-icons/react";
import {
  FeatherIcon,
  HandPalmIcon,
  HeartIcon,
  StackIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Stagger, StaggerItem } from "@/components/motion/stagger";

// Each claim is checked: sizes are the size-limit budgets, the rest are rules
// the core is tested against.
const FACTS: { icon: Icon; title: string; body: string; hue: string }[] = [
  {
    icon: FeatherIcon,
    title: "About 6 KB",
    body: "The core plus one effect, gzipped. Each extra effect adds under 1 KB.",
    hue: "text-pink",
  },
  {
    icon: StackIcon,
    title: "One canvas",
    body: "Every effect shares one canvas above the page, even over dialogs.",
    hue: "text-sky",
  },
  {
    icon: HeartIcon,
    title: "Kind by default",
    body: "Skips reduced motion, forced colors, text selection and modifier clicks.",
    hue: "text-coral",
  },
  {
    icon: HandPalmIcon,
    title: "Never in the way",
    body: "Passive listeners only. It never prevents a click, a drag or a scroll.",
    hue: "text-mint",
  },
];

export function Facts() {
  return (
    <Stagger play="view" gap={0.06} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {FACTS.map(({ icon: Glyph, title, body, hue }) => (
        <StaggerItem
          key={title}
          className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 rounded-3xl bg-surface p-4 sm:flex sm:flex-col sm:items-start sm:gap-3 sm:rounded-[1.75rem] sm:p-6"
        >
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-raised shadow-soft">
            <Glyph weight="fill" className={`size-6 ${hue}`} aria-hidden="true" />
          </span>
          <h3 className="font-display text-lead sm:text-title lg:text-lead font-semibold text-ink">
            {title}
          </h3>
          <p className="col-span-2 text-small text-ink-secondary">{body}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
