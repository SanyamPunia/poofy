import { classic, type TorphPlugin } from "torph";

/** The mark hues, in the order the letters take them. */
const HUES = ["pink", "amber", "mint", "sky", "lilac", "coral"] as const;

/**
 * A torph plugin that gives every letter its own mark hue, in order, and keeps
 * the letters as boxes at rest, so the colors hold before, during and after a
 * morph. A letter shared by the old and new word keeps its box and slides.
 */
export function rainbow(): TorphPlugin {
  const base = classic();
  const text = base.kinds?.text ?? {};
  return {
    ...base,
    name: "rainbow",
    boxes: () => true,
    whole(value, ctx) {
      const seen = new Map<string, number>();
      return Array.from(value).map((ch, i) => {
        const n = seen.get(ch) ?? 0;
        seen.set(ch, n + 1);
        return { id: ctx.id(`${ch}:${n}`), string: ch, kind: `hue-${i % HUES.length}` };
      });
    },
    kinds: {
      ...base.kinds,
      ...Object.fromEntries(HUES.map((_, i) => [`hue-${i}`, text])),
    },
    css: HUES.map((h, i) => `[torph-kind="hue-${i}"]{color:var(--color-${h})}`).join(""),
  };
}
