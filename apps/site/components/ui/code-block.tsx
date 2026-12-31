"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { highlight } from "sugar-high";
import { TextMorph } from "torph/react";
import { useHeight } from "@/components/motion/use-height";
import { Choice } from "@/components/ui/choice";
import { addedLines } from "@/lib/line-diff";
import { syntax } from "@/lib/syntax-morph";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { type Lang, LangIcon } from "./lang-icon";
import { LineNumbersToggle, useLineNumbers } from "./line-numbers";

export interface CodeFile {
  id: string;
  label: Lang;
  code: string;
}

interface CodeBlockProps {
  /** One snippet, or several shown as tabs in the header. */
  code?: string;
  files?: readonly CodeFile[];
  /** The header label for a single snippet. */
  label?: Lang;
  /** A snippet shown before this one. Lines this one adds are highlighted. */
  base?: string;
  className?: string;
}

// One plugin instance: torph rebuilds the morph only when a plugin changes.
const MORPH = [syntax()];

// The morph and the height tween share one duration, so the card lands with
// the code. torph's 400ms default felt slow for a tab switch.
const MORPH_MS = 240;

/** A highlighted snippet in a card with a header: its label or tabs, and copy. */
export function CodeBlock({
  code,
  files,
  label = "JavaScript",
  base,
  className,
}: CodeBlockProps) {
  const [tab, setTab] = useState(files?.[0]?.id ?? "");
  const current = files ? (files.find((f) => f.id === tab) ?? files[0]) : undefined;
  const text = current?.code ?? code ?? "";
  const added = base === undefined ? null : addedLines(base, text);
  const [inner, height] = useHeight<HTMLDivElement>();
  const group = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Shell commands get no numbers: they are one line to paste.
  const numberable = !(!files && label === "Terminal");
  const numbered = useLineNumbers() && numberable;
  const gutter = Array.from({ length: text.split("\n").length }, (_, i) => i + 1).join(
    "\n",
  );

  return (
    <div
      // Read by "Copy page". The morphing code repeats its text for screen
      // readers, so its textContent is not the source.
      data-code-lang={current?.label ?? label}
      data-code={text}
      className={cn(
        // min-w-0: the block does not clip, so without it a grid or flex
        // parent would size it to its longest code line.
        "min-w-0 rounded-2xl bg-raised ring-1 ring-stroke",
        className,
      )}
    >
      <div className="flex h-11 items-center justify-between gap-3 border-stroke border-b pr-1.5 pl-2">
        {files ? (
          <fieldset aria-label="Code flavor" className="flex min-w-0 items-center gap-1">
            {files.map((f) => (
              <Choice
                key={f.id}
                look="tab"
                group={group}
                selected={f.id === tab}
                onSelect={() => setTab(f.id)}
              >
                <LangIcon lang={f.label} />
                {f.label}
              </Choice>
            ))}
          </fieldset>
        ) : (
          <span className="flex items-center gap-2 pl-2 font-mono text-tiny text-ink-muted">
            <LangIcon lang={label} />
            {label}
          </span>
        )}
        <div className="flex shrink-0 items-center gap-0.5">
          {numberable && <LineNumbersToggle />}
          <CopyButton text={text} label="Copy code" side="top-end" />
        </div>
      </div>
      {/* The frame tweens its height. The code itself never sits in a layout
          animation, because that scales the text. The frame clips, not the
          block, so the copy tooltip can show above the block. */}
      <motion.div
        animate={{ height }}
        initial={false}
        transition={{ type: "spring", bounce: 0, duration: MORPH_MS / 1000 }}
        className="relative overflow-hidden rounded-b-2xl"
      >
        <div ref={inner}>
          <pre className="relative isolate flex overflow-x-auto whitespace-pre p-4 font-mono text-small leading-relaxed">
            {/* The gutter tweens its width, so the code slides over rather
                than jumping. aria-hidden keeps it out of "Copy page". */}
            <AnimatePresence initial={false}>
              {numbered && (
                <motion.span
                  key="gutter"
                  aria-hidden="true"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "auto", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ type: "spring", bounce: 0, duration: MORPH_MS / 1000 }}
                  className="shrink-0 select-none overflow-hidden text-right text-ink-muted tabular-nums"
                >
                  <span className="block w-max pr-4">{gutter}</span>
                </motion.span>
              )}
            </AnimatePresence>
            {/* One bar per added line, behind the code. `lh` is the pre's line
                height, so a bar matches its line at any font size. */}
            {[...(added ?? [])].map((line) => (
              <span
                key={line}
                aria-hidden="true"
                data-added-line={line + 1}
                className="-z-1 absolute inset-x-0 h-[1lh] border-mint border-l-2 bg-mint/15"
                style={{ top: `calc(var(--spacing) * 4 + ${line}lh)` }}
              />
            ))}
            {/* Shell commands are not TypeScript: the highlighter would read
                the // in a URL as a comment. */}
            {!files && label === "Terminal" ? (
              <code className="text-ink">{text}</code>
            ) : mounted ? (
              <TextMorph as="code" plugins={MORPH} duration={MORPH_MS}>
                {text}
              </TextMorph>
            ) : (
              // The server and the first paint get sugar-high's markup, so the
              // code is colored before scripts run. torph takes over on mount
              // with the same --sh-* colors, so the handoff does not show.
              // biome-ignore lint/security/noDangerouslySetInnerHtml: sugar-high HTML-escapes every token, including strings and comments, so text from the playground's URL renders inert.
              <code dangerouslySetInnerHTML={{ __html: highlight(text) }} />
            )}
          </pre>
        </div>
      </motion.div>
    </div>
  );
}
