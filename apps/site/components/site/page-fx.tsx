"use client";

import { usePoofy } from "@poofy/react";
import { CONTROLS } from "poofy";
import { getEffect } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { useCursorEffect } from "./cursor-effect";

// Demo pads play their own effect, so the page binding stays out of them.
const SKIP = `${CONTROLS}, [data-fx-pad]`;

/** The visitor's chosen effect, on its own trigger, anywhere that is not a control or a demo pad. */
export function PageFx() {
  const entry = getEffect(useCursorEffect());
  // A one-color effect defaults to the text color where the event happened,
  // which is plain ink on most of the page. The tiles and pads tint it with
  // the effect's hue, so the page uses the same hue. Effects with a `colors`
  // palette keep their own.
  const options =
    "color" in entry.effect.defaults ? { color: HUE[entry.hue].hex } : undefined;
  usePoofy(entry.effect, {
    on: entry.trigger,
    options,
    // A selector, not `window`: the hook also renders on the server, where
    // `window` does not exist. "body" delegates for the whole page.
    target: "body",
    filter: (event) => !(event.target as Element).closest(SKIP),
  });
  return null;
}
