/**
 * The portfolio burst's keyframes and timing, copied from
 * www/components/ui/site-cursor.tsx. The confetti test plays these through
 * WAAPI and checks that the canvas effect lands on the same pose.
 */
export function referenceKeyframes(dx: number, dy: number): Keyframe[] {
  return [
    { transform: "translate(-1px, -1px)", opacity: 0.95 },
    {
      transform: `translate(${dx * 0.75}px, ${dy * 0.65}px)`,
      opacity: 0.85,
      offset: 0.55,
    },
    {
      transform: `translate(${dx}px, ${dy + 8}px) scale(0.3)`,
      opacity: 0,
    },
  ];
}

export function referenceTiming(i: number): KeyframeAnimationOptions {
  return {
    duration: 420 + i * 12,
    easing: "cubic-bezier(0.2, 0.7, 0.4, 1)",
    fill: "forwards",
  };
}
