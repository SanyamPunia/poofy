import { parse, type TokenType } from "sugar-high/core";
import { languages } from "sugar-high/lang";
import { classic, type TorphPlugin } from "torph";

// The TypeScript preset knows the keywords and JSX that plain `parse` misses.
const TS = languages.find((l) => l.id === "typescript")?.config;

const TYPES: readonly TokenType[] = [
  "identifier",
  "keyword",
  "string",
  "class",
  "property",
  "entity",
  "jsxliterals",
  "sign",
  "comment",
  "break",
  "space",
];

/**
 * A torph plugin that cuts code into sugar-high tokens. Each token is a box
 * with a kind, colored by the same `--sh-*` variables as `highlight()`, and the
 * boxes stay at rest, so the colors hold before, during and after a morph.
 */
export function syntax(): TorphPlugin {
  const base = classic();
  const text = base.kinds?.text ?? {};
  return {
    ...base,
    name: "syntax",
    boxes: () => true,
    whole(value, ctx) {
      // The id is the token and how many times it came before, so the same
      // token in the old and new code keeps its box and slides into place.
      const seen = new Map<string, number>();
      const segment = (type: TokenType, string: string) => {
        const key = `${type}:${string}`;
        const n = seen.get(key) ?? 0;
        seen.set(key, n + 1);
        return { id: ctx.id(`${key}:${n}`), string, kind: `sh-${type}` };
      };
      return parse(value, TS).lines.flatMap((line, i) => [
        ...(i > 0 ? [segment("break", "\n")] : []),
        ...line.tokens.map((t) => segment(t.type, t.value)),
      ]);
    },
    // Every token kind arrives and leaves the way torph's own text does.
    kinds: {
      ...base.kinds,
      ...Object.fromEntries(TYPES.map((t) => [`sh-${t}`, text])),
    },
    css: TYPES.map((t) => `[torph-kind="sh-${t}"]{color:var(--sh-${t})}`).join(""),
  };
}
