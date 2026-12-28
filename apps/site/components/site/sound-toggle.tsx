"use client";

import { SpeakerHighIcon, SpeakerSlashIcon } from "@phosphor-icons/react";
import { play, setEnabled, unlock } from "cuelume";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

const KEY = "poofy-site:sound";

/** Turns interface sounds on and off. The choice is kept in localStorage. */
export function SoundToggle() {
  const [on, setOn] = useState(true);

  // Read after mount, so the server and the first client render agree.
  useEffect(() => {
    // Storage access throws when the browser blocks it. Sound stays on then.
    let saved = true;
    try {
      saved = localStorage.getItem(KEY) !== "off";
    } catch {}
    setOn(saved);
    setEnabled(saved);
  }, []);

  const toggle = async () => {
    const next = !on;
    setOn(next);
    setEnabled(next);
    try {
      localStorage.setItem(KEY, next ? "on" : "off");
    } catch {}
    if (next && (await unlock())) play("select");
  };

  const label = on ? "Mute sounds" : "Turn sounds on";
  return (
    <Tooltip label={label} side="bottom">
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-pressed={on}
        className={buttonClass("ghost", "icon", "relative")}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={on ? "on" : "off"}
            initial={{ opacity: 0, scale: 0.6, filter: "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.6, filter: "blur(3px)" }}
            transition={{ duration: 0.18 }}
            className="inline-flex"
          >
            {on ? (
              <SpeakerHighIcon weight="bold" className="size-4" aria-hidden="true" />
            ) : (
              <SpeakerSlashIcon weight="bold" className="size-4" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
      </button>
    </Tooltip>
  );
}
