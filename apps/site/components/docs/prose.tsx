import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

function HeadingAnchor({ id, children }: { id: string; children: ReactNode }) {
  return (
    // A hairline runs out from the title. On hover or focus it darkens and a
    // muted # fades in where the title meets it.
    <span className="flex items-center gap-2 after:h-px after:min-w-6 after:flex-1 after:bg-stroke after:transition-colors after:duration-150 has-[a:focus-visible]:after:bg-stroke-strong has-[a:hover]:after:bg-stroke-strong motion-reduce:after:transition-none">
      <a
        href={`#${id}`}
        data-heading-anchor=""
        data-cuelume-select=""
        className="group focus-ring inline-flex items-center gap-2 rounded-sm"
      >
        {children}
        <span
          aria-hidden="true"
          className="select-none font-mono text-small font-normal text-ink-muted opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
        >
          #
        </span>
      </a>
    </span>
  );
}

export function DocSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="flex scroll-mt-32 lg:scroll-mt-24 flex-col gap-4">
      <h2 className="font-display text-title font-semibold text-ink">
        <HeadingAnchor id={id}>{title}</HeadingAnchor>
      </h2>
      {children}
    </section>
  );
}

export function SubHead({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3
      id={id}
      className="mt-4 scroll-mt-32 lg:scroll-mt-24 font-display text-lead font-semibold text-ink"
    >
      <HeadingAnchor id={id}>{children}</HeadingAnchor>
    </h3>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-body text-ink-secondary">{children}</p>;
}

export function C({ children }: { children: ReactNode }) {
  return (
    <code className="wrap-anywhere rounded-md bg-surface px-1.5 py-0.5 font-mono text-[0.875em] text-ink">
      {children}
    </code>
  );
}

export function List({ children }: { children: ReactNode }) {
  return <ul className="flex flex-col gap-2 text-body text-ink-secondary">{children}</ul>;
}

export function Item({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden="true"
        className="mt-2.5 inline-block size-1.5 shrink-0 rounded-full bg-stroke-strong"
      />
      <span>{children}</span>
    </li>
  );
}

/** A table of names, a middle column and descriptions. */
export function RefTable({
  head,
  rows,
  className,
}: {
  head: [string, string, string];
  rows: readonly (readonly [string, string, string])[];
  className?: string;
}) {
  return (
    <div className={cn("overflow-x-auto rounded-2xl bg-surface", className)}>
      <table className="w-full border-collapse text-left text-small max-sm:block">
        <thead className="max-sm:sr-only">
          <tr className="text-ink-muted">
            {head.map((h) => (
              <th key={h} className="px-4 pt-3 pb-2 font-display font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {rows.map(([a, b, c]) => (
            <tr
              key={a}
              className="border-stroke border-t align-top max-sm:flex max-sm:flex-wrap max-sm:items-baseline max-sm:gap-x-3 max-sm:gap-y-1 max-sm:px-4 max-sm:py-3 max-sm:first:border-0"
            >
              <td className="font-mono text-ink wrap-anywhere max-sm:font-semibold sm:whitespace-nowrap sm:px-4 sm:py-2.5">
                {a}
              </td>
              <td className="font-mono text-ink-secondary wrap-anywhere max-sm:text-tiny sm:max-w-56 sm:px-4 sm:py-2.5">
                <span aria-hidden="true" className="font-sans sm:hidden">
                  {head[1]}{" "}
                </span>
                {b}
              </td>
              <td className="text-ink-secondary wrap-anywhere max-sm:w-full sm:px-4 sm:py-2.5">
                {c}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
