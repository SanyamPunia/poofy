"use client";

import { animate, useAnimate, useReducedMotion } from "motion/react";
import type { Trigger } from "poofy";
import { useEffect } from "react";

// Far from any real pointer id, so a real pointer and the ghost never mix.
const GHOST_ID = 4242;
// Where the ghost acts, as a share of the pad, away from the mark in the middle.
const SPOT = { x: 0.24, y: 0.3 };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Sends a pointer event to the pad, so the pad's real binding plays its
 * effect. The library listens for these events and has no other way in.
 */
function fire(pad: HTMLElement, type: string, x: number, y: number): void {
  const r = pad.getBoundingClientRect();
  const init = {
    bubbles: true,
    cancelable: true,
    composed: true,
    clientX: r.left + x,
    clientY: r.top + y,
    button: 0,
    buttons: type === "pointerdown" || type === "pointermove" ? 1 : 0,
    detail: type === "click" ? 1 : 0,
  };
  pad.dispatchEvent(
    type === "click"
      ? new MouseEvent(type, init)
      : new PointerEvent(type, {
          ...init,
          pointerId: GHOST_ID,
          pointerType: "mouse",
          isPrimary: false,
        }),
  );
}

/**
 * A pointer that plays the pad's effect once, the first time the pad is
 * well in view. People who only scroll still see each effect move, and on a
 * phone it is the only way to see the hover and wheel ones. A real press on
 * the pad stops it.
 */
export function GhostCursor({
  trigger,
  delay = 0,
}: {
  trigger: Trigger;
  delay?: number;
}) {
  const [scope, run] = useAnimate<HTMLSpanElement>();
  const still = useReducedMotion();

  useEffect(() => {
    const ghost = scope.current;
    const pad = ghost?.parentElement;
    // Automated browsers skip the demo, so end-to-end tests see only their
    // own input. Reduced motion skips it, since the effects skip too.
    if (!ghost || !pad || still || navigator.webdriver) return;

    let stopped = false;
    const stop = (event: Event) => {
      if (event.isTrusted) stopped = true;
    };
    pad.addEventListener("pointerdown", stop);

    const play = async () => {
      await sleep(delay);
      if (stopped) return;
      const w = pad.clientWidth;
      const h = pad.clientHeight;
      const x = w * SPOT.x;
      const y = h * SPOT.y;
      await run(
        scope.current,
        { x: w * 0.8, y: h * 0.9, opacity: 0, scale: 1 },
        { duration: 0 },
      );
      await run(
        scope.current,
        { x, y, opacity: 1 },
        { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      );
      if (stopped) return run(scope.current, { opacity: 0 }, { duration: 0.2 });

      if (trigger === "move") {
        // A loop to the right and back, one event per frame, as a hand would.
        await animate(0, 1, {
          duration: 1.1,
          ease: "easeInOut",
          onUpdate: (t) => {
            const px = x + Math.sin(t * Math.PI) * w * 0.34;
            const py = y + Math.sin(t * Math.PI * 2) * h * 0.12;
            ghost.style.transform = `translateX(${px}px) translateY(${py}px)`;
            fire(pad, "pointermove", px, py);
          },
        });
      } else {
        const press = run(scope.current, { scale: 0.82 }, { duration: 0.12 });
        fire(pad, "pointerdown", x, y);
        await press;
        // A hold needs the button down past its delay and through its fill.
        if (trigger === "hold") await sleep(1300);
        else await sleep(60);
        fire(pad, "pointerup", x, y);
        if (trigger === "click") fire(pad, "click", x, y);
        await run(
          scope.current,
          { scale: 1 },
          { type: "spring", bounce: 0.5, duration: 0.3 },
        );
      }
      await sleep(500);
      await run(scope.current, { opacity: 0 }, { duration: 0.3 });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        void play();
      },
      { threshold: 0.6 },
    );
    io.observe(pad);
    return () => {
      stopped = true;
      io.disconnect();
      pad.removeEventListener("pointerdown", stop);
    };
  }, [scope, run, still, trigger, delay]);

  return (
    <span
      ref={scope}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 opacity-0"
    >
      <svg aria-hidden="true" viewBox="-2 -2 19 26" className="size-6">
        <path
          d="M0 0 L0 19 L5 14.5 L8.5 22 L12 20.5 L8.6 13.2 L15 13.2 Z"
          className="fill-ink stroke-raised"
          strokeWidth={2}
          strokeLinejoin="round"
          paintOrder="stroke"
        />
      </svg>
    </span>
  );
}
