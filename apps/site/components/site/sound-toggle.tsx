"use client";

import { SpeakerHighIcon, SpeakerSlashIcon } from "@phosphor-icons/react";
import { play, setEnabled, unlock } from "cuelume";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Tooltip } from "@/components/ui/tooltip";

const KEY = "poofy-site:sound";

/** Turns interface sounds on and off. The choice is kept in localStorage. */
export function SoundToggle() {
  const [on, setOn] = useState(true);

  // Read after mount, so the server and the first client render agree.
  useEffect(() => {
    const saved = localStorage.getItem(KEY) !== "off";
    setOn(saved);
    setEnabled(saved);
  }, []);

  const toggle = async () => {
    const next = !on;
    setOn(next);
    setEnabled(next);
    localStorage.setItem(KEY, next ? "on" : "off");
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
        className="focus-ring relative inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-ink-secondary transition-all duration-200 hover:bg-surface hover:text-ink active:scale-[0.98]"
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
