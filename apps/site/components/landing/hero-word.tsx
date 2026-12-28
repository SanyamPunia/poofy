"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { TextMorph } from "torph/react";
import { rainbow } from "@/lib/rainbow-morph";

// The library covers more than clicks, so the headline cycles through a few.
const WORDS = ["click", "drag", "hold", "scroll"] as const;
const MORPH = [rainbow()];
const EVERY_MS = 2400;

/** The last word of the hero headline, morphing through the triggers. */
export function HeroWord() {
  const [index, setIndex] = useState(0);
  const still = useReducedMotion();

  useEffect(() => {
    if (still) return;
    const id = setInterval(() => {
      // A hidden tab would queue morphs nobody sees.
      if (!document.hidden) setIndex((i) => (i + 1) % WORDS.length);
    }, EVERY_MS);
    return () => clearInterval(id);
  }, [still]);

  return (
    <TextMorph as="span" plugins={MORPH} className="align-baseline! tracking-tight">
      {WORDS[index]}
    </TextMorph>
  );
}
