import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "soft" | "ghost";
type Size = "sm" | "md" | "lg";

const BASE =
  "focus-ring inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 rounded-full font-display font-medium transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

const VARIANT: Record<Variant, string> = {
  primary: "bg-inverse text-on-inverse shadow-pill hover:bg-inverse-hover",
  soft: "bg-surface text-ink hover:bg-surface-hover aria-expanded:bg-surface-hover",
  ghost: "text-ink-secondary hover:bg-surface hover:text-ink aria-expanded:bg-surface",
};

const SIZE: Record<Size, string> = {
  sm: "h-8 px-3 text-small",
  md: "h-10 px-4 text-body",
  lg: "h-12 px-6 text-body",
};

/**
 * cuelume attributes. Every control plays the crisp `select` detent rather
 * than its default cue, because tap and navigate sweep. Buttons and links
 * keep their own attribute so a later change can tell them apart.
 */
function sound(kind: "tap" | "navigate") {
  return { [`data-cuelume-${kind}`]: "select" };
}

export function buttonClass(
  variant: Variant = "soft",
  size: Size = "md",
  className?: string,
): string {
  return cn(BASE, VARIANT[variant], SIZE[size], className);
}

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      {...sound("tap")}
      {...props}
    />
  );
}

interface ButtonLinkProps {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={buttonClass(variant, size, className)}
      {...sound("navigate")}
    >
      {children}
    </Link>
  );
}
