"use client";

import { CheckIcon, CircleNotchIcon, CopyIcon } from "@phosphor-icons/react";
import { fire } from "poofy";
import { confetti } from "poofy/confetti";
import { useEffect, useRef, useState } from "react";
import { TextMorph } from "torph/react";
import { Button } from "@/components/ui/button";
import { INSTALL } from "@/lib/constants";

// The defaults suit a click point. From a button's center they land on the
// button itself, so the burst reaches past its edges.
const BURST = {
  count: 28,
  minDistance: 56,
  maxDistance: 120,
  sizes: [3, 4, 4],
  duration: 700,
  fall: 18,
};

// A copy finishes at once, so the demo waits this long before it fires. The
// pause shows that the confetti comes when the work ends, not on the click.
const DEMO_DELAY = 900;
const RESET_AFTER = 1600;

type Phase = "idle" | "copying" | "copied";

const LABEL: Record<Phase, string> = {
  idle: "Copy install command",
  copying: "Copying",
  copied: "Copied",
};

const ICON: Record<Phase, typeof CopyIcon> = {
  idle: CopyIcon,
  copying: CircleNotchIcon,
  copied: CheckIcon,
};

/** Shows `fire()` on a real action: the confetti plays when the copy ends. */
export function FireTry() {
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const Icon = ICON[phase];

  return (
    <div
      data-fx-pad=""
      className="paper flex flex-col items-center justify-center gap-3 rounded-2xl bg-raised px-4 py-8 ring-1 ring-stroke"
    >
      <Button
        variant="primary"
        aria-busy={phase === "copying"}
        onClick={async (event) => {
          if (phase === "copying") return;
          const button = event.currentTarget;
          setPhase("copying");
          clearTimeout(timer.current);
          try {
            await navigator.clipboard.writeText(INSTALL);
            await new Promise((done) => {
              timer.current = setTimeout(done, DEMO_DELAY);
            });
          } catch {
            setPhase("idle");
            return;
          }
          fire(confetti, button, { options: BURST });
          setPhase("copied");
          timer.current = setTimeout(() => setPhase("idle"), RESET_AFTER);
        }}
      >
        <Icon
          aria-hidden="true"
          className={phase === "copying" ? "size-4 animate-spin" : "size-4"}
        />
        <TextMorph as="span" className="align-baseline!">
          {LABEL[phase]}
        </TextMorph>
      </Button>
      <span className="font-display text-tiny font-medium text-ink-muted">
        Confetti plays when the copy finishes
      </span>
    </div>
  );
}
