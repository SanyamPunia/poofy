"use client";

import { usePoofy } from "@poofy/react";
import { CONTROLS } from "poofy";
import { getEffect } from "@/lib/effects";
import { useCursorEffect } from "./cursor-effect";

// Demo pads play their own effect. The menu and its backdrop stay quiet.
const SKIP = `${CONTROLS}, [data-fx-pad], #mobile-menu`;

/** The visitor's chosen effect, on its own trigger, anywhere that is not a control or a demo pad. */
export function PageFx() {
  const entry = getEffect(useCursorEffect());
  usePoofy(entry.effect, {
    on: entry.trigger,
    // A selector, not `window`: the hook also renders on the server, where
    // `window` does not exist. "body" delegates for the whole page.
    target: "body",
    filter: (event) => !(event.target as Element).closest(SKIP),
  });
  return null;
}
