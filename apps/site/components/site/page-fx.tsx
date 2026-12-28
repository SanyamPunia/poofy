"use client";

import { usePoofy } from "@poofy/react";
import { CONTROLS } from "poofy";
import { confetti } from "poofy/confetti";

// Demo pads play their own effect, so the page binding stays out of them.
const SKIP = `${CONTROLS}, [data-fx-pad]`;

/** Confetti on every click on the page that is not a control or a demo pad. */
export function PageFx() {
  usePoofy(confetti, {
    on: "click",
    // A selector, not `window`: the hook also renders on the server, where
    // `window` does not exist. "body" delegates for the whole page.
    target: "body",
    filter: (event) => !(event.target as Element).closest(SKIP),
  });
  return null;
}
