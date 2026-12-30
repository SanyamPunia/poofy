import type { ReactNode } from "react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";

/** A section's heading and one supporting line, centered. */
export function SectionHead({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Stagger
      play="view"
      className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center"
    >
      <StaggerItem>
        <p className="font-display text-small font-medium text-ink-muted">{eyebrow}</p>
      </StaggerItem>
      <StaggerItem>
        <h2 className="text-balance font-display text-display font-semibold text-ink">
          {title}
        </h2>
      </StaggerItem>
      {children ? (
        <StaggerItem>
          <p className="text-pretty text-body text-ink-secondary sm:text-lead">
            {children}
          </p>
        </StaggerItem>
      ) : null}
    </Stagger>
  );
}
