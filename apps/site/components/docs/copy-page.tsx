"use client";

import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { TextMorph } from "torph/react";
import { Button } from "@/components/ui/button";
import { pageMarkdown } from "@/lib/page-markdown";

/** Copies the article it sits in as Markdown, for pasting into an AI chat. */
export function CopyPage() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Button
      size="sm"
      onClick={async (event) => {
        const article = event.currentTarget.closest("article");
        if (!article) return;
        try {
          await navigator.clipboard.writeText(pageMarkdown(article));
        } catch {
          // Denied or not available. The label stays, so nothing claims a copy.
          return;
        }
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1400);
      }}
    >
      {copied ? (
        <CheckIcon weight="bold" className="size-4" aria-hidden="true" />
      ) : (
        <CopyIcon weight="bold" className="size-4" aria-hidden="true" />
      )}
      <TextMorph as="span" className="align-baseline!">
        {copied ? "Copied" : "Copy page"}
      </TextMorph>
    </Button>
  );
}
