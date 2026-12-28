import {
  referenceKeyframes,
  referenceTiming,
} from "../../../packages/poofy/test/fixtures/reference-confetti";

const COLORS = ["#ec8fb0", "#efb45c", "#74c2a1", "#a596d8", "#82b5e0"];

/** The portfolio burst as DOM nodes, for a side-by-side check. Playground only. */
export function referenceBurst(layer: HTMLElement, x: number, y: number): void {
  for (let i = 0; i < 8; i++) {
    const element = document.createElement("span");
    const size = i % 3 === 0 ? 2 : 3;
    Object.assign(element.style, {
      position: "fixed",
      left: `${x}px`,
      top: `${y}px`,
      width: `${size}px`,
      height: `${size}px`,
      backgroundColor: COLORS[i % COLORS.length],
      pointerEvents: "none",
    });
    layer.append(element);
    const angle = (i / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    const distance = 18 + Math.random() * 18;
    const animation = element.animate(
      referenceKeyframes(Math.cos(angle) * distance, Math.sin(angle) * distance),
      referenceTiming(i),
    );
    animation.finished.then(
      () => element.remove(),
      () => {},
    );
  }
}
