"use client";

import { bind, setVolume } from "cuelume";
import { MotionConfig } from "motion/react";
import { type ReactNode, useEffect } from "react";

/**
 * Motion follows the system reduced-motion setting. cuelume wires every
 * data-cuelume-* element once, including ones rendered later. Sound stays
 * quiet: low volume, and subtle emphasis set on the body in the layout.
 */
export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    setVolume(0.45);
    return bind();
  }, []);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
