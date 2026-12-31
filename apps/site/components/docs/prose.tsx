import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HeadingLink } from "./heading-link";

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
      {/* pr-9 leaves room for the link icon at the end of the title. */}
      <h2 className="relative w-fit pr-9 font-display text-title font-semibold text-ink">
        {title}
        <HeadingLink id={id} label={title} />
      </h2>
      {children}
    </section>
  );
}

export function SubHead({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3
      id={id}
      className={cn(
        "relative mt-4 w-fit scroll-mt-32 lg:scroll-mt-24 font-display text-lead font-semibold text-ink",
        id && "pr-9",
      )}
    >
      {children}
      {id ? (
        <HeadingLink id={id} label={typeof children === "string" ? children : id} />
      ) : null}
    </h3>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-body text-ink-secondary">{children}</p>;
}

export function C({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[0.875em] text-ink">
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

/**
 * A table of names, a middle column and descriptions. Phones have no room for
 * three columns, so each row stacks there: the name and the middle value on
 * one line, the description under them. The cells stay a real table, so
 * "Copy page" still reads a Markdown table.
 */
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
      <table className="w-full border-collapse text-left text-small max-sm:block sm:min-w-xl">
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
                {/* The column name, shown only where the header is hidden. */}
                <span aria-hidden="true" className="font-sans sm:hidden">
                  {head[1]}{" "}
                </span>
                {b}
              </td>
              <td className="text-ink-secondary max-sm:w-full sm:px-4 sm:py-2.5">{c}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
