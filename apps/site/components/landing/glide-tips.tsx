"use client";

/*
 * One tooltip shared by a row of icon buttons. Moving from one button to the
 * next glides the bubble across, tweens its width, and slides the old label
 * out while the new one slides in, in the direction of travel. After the
 * first tooltip, the next opens at once.
 *
 * The motion is adapted from penstroke by Aviral Jain
 * (https://github.com/aviralj02/penstroke, MIT): its TooltipProvider and
 * swapLabels. This version only opens above, inside one positioned parent.
 */

import {
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

const OPEN_MS = 350;
const CLOSE_MS = 90;
/** How long after a close the next tooltip still opens at once. */
const WARM_MS = 400;
const SLIDE = 12;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface Tip {
  trigger: HTMLElement;
  label: string;
}

/** Slides the old label out and the new one in, along the bubble's travel. */
function swapLabels(text: HTMLElement, leaving: HTMLElement, old: string, dx: number) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const by = (sign: number) => `${sign * Math.sign(dx) * SLIDE}px 0`;
  const timing = { duration: 250, easing: EASE };
  for (const node of [text, leaving]) for (const a of node.getAnimations()) a.cancel();
  leaving.textContent = old;
  leaving.animate({ opacity: [1, 0], translate: ["0 0", by(1)] }, timing);
  text.animate({ opacity: [0, 1], translate: [by(-1), "0 0"] }, timing);
}

/**
 * Returns the props for each trigger and the bubble to render once inside
 * the triggers' positioned parent.
 */
export function useGlideTips(): {
  tipProps: (label: string) => {
    onPointerEnter: (event: PointerEvent<HTMLElement>) => void;
    onPointerLeave: (event: PointerEvent<HTMLElement>) => void;
    onFocus: (event: FocusEvent<HTMLElement>) => void;
    onBlur: (event: FocusEvent<HTMLElement>) => void;
  };
  bubble: ReactNode;
} {
  const [tip, setTip] = useState<Tip | null>(null);
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const leaving = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wanted = useRef<HTMLElement | null>(null);
  const warmUntil = useRef(0);
  const shown = useRef<{ x: number; label: string } | null>(null);

  const close = useCallback(() => {
    clearTimeout(timer.current);
    wanted.current = null;
    if (warmUntil.current === Number.POSITIVE_INFINITY)
      warmUntil.current = performance.now() + WARM_MS;
    setOpen(false);
  }, []);

  const show = useCallback((next: Tip, now: boolean) => {
    clearTimeout(timer.current);
    wanted.current = next.trigger;
    const reveal = () => {
      warmUntil.current = Number.POSITIVE_INFINITY;
      setTip(next);
      setOpen(true);
    };
    if (now || performance.now() < warmUntil.current) reveal();
    else timer.current = setTimeout(reveal, OPEN_MS);
  }, []);

  const hide = useCallback(
    (trigger: HTMLElement) => {
      if (wanted.current !== trigger) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(close, CLOSE_MS);
    },
    [close],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("keydown", onKey);
    };
  }, [close]);

  // Place the bubble over its trigger, measured against the anchor's parent.
  useLayoutEffect(() => {
    const node = anchor.current;
    const label = text.current;
    if (!open || !tip || !node || !label || !box.current || !leaving.current) {
      shown.current = null;
      return;
    }
    const parent = node.offsetParent?.getBoundingClientRect();
    const r = tip.trigger.getBoundingClientRect();
    const x = Math.round(r.left + r.width / 2 - (parent?.left ?? 0));
    const last = shown.current;
    // It glides only from an open tooltip. A fresh one appears in place.
    node.toggleAttribute("data-glide", last !== null);
    node.style.transform = `translateX(${x}px)`;
    box.current.style.width = `${label.offsetWidth}px`;
    if (last && last.label !== tip.label)
      swapLabels(label, leaving.current, last.label, x - last.x);
    shown.current = { x, label: tip.label };
  }, [open, tip]);

  const tipProps = (label: string) => ({
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType !== "touch")
        show({ trigger: event.currentTarget, label }, false);
    },
    onPointerLeave: (event: PointerEvent<HTMLElement>) => hide(event.currentTarget),
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.target.matches(":focus-visible"))
        show({ trigger: event.currentTarget, label }, true);
    },
    onBlur: (event: FocusEvent<HTMLElement>) => hide(event.currentTarget),
  });

  const bubble = (
    <div
      ref={anchor}
      aria-hidden="true"
      data-tooltip={open ? "open" : "closed"}
      className="glide-anchor pointer-events-none absolute bottom-full left-0 z-50 mb-2 flex size-0 items-end justify-center"
    >
      <div
        ref={box}
        className="glide-tip grid shrink-0 grid-cols-[minmax(0,1fr)] justify-items-center overflow-clip whitespace-nowrap rounded-full bg-inverse font-sans text-tiny text-on-inverse *:col-start-1 *:row-start-1 *:w-max *:px-2.5 *:py-1"
      >
        <span ref={leaving} className="opacity-0" />
        <span ref={text}>{tip?.label}</span>
      </div>
    </div>
  );

  return { tipProps, bubble };
}
