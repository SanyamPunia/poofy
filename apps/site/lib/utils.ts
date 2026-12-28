import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The type scale is named by role, so tailwind-merge has to be told these are
// font sizes. Without it `text-body` lands in the color group and loses to a tone.
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["hero", "display", "title", "lead", "body", "small", "tiny"] },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return merge(clsx(inputs));
}
