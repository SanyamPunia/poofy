import type { Hue } from "./effects";

/** The one map from an effect's hue to its classes. Nothing else maps hues. */
export const HUE: Record<Hue, { text: string; bg: string; soft: string; hex: string }> = {
  pink: { text: "text-pink", bg: "bg-pink", soft: "bg-pink/15", hex: "#ec8fb0" },
  sky: { text: "text-sky", bg: "bg-sky", soft: "bg-sky/15", hex: "#82b5e0" },
  amber: { text: "text-amber", bg: "bg-amber", soft: "bg-amber/15", hex: "#efb45c" },
  mint: { text: "text-mint", bg: "bg-mint", soft: "bg-mint/15", hex: "#74c2a1" },
  lilac: { text: "text-lilac", bg: "bg-lilac", soft: "bg-lilac/15", hex: "#a596d8" },
  coral: { text: "text-coral", bg: "bg-coral", soft: "bg-coral/15", hex: "#f2937a" },
  smoke: { text: "text-smoke", bg: "bg-smoke", soft: "bg-smoke/15", hex: "#a99f96" },
  lime: { text: "text-lime", bg: "bg-lime", soft: "bg-lime/15", hex: "#9fc25a" },
  rose: { text: "text-rose", bg: "bg-rose", soft: "bg-rose/15", hex: "#e8708c" },
  teal: { text: "text-teal", bg: "bg-teal", soft: "bg-teal/15", hex: "#5db7bd" },
  gold: { text: "text-gold", bg: "bg-gold", soft: "bg-gold/15", hex: "#e6a23c" },
  slate: { text: "text-slate", bg: "bg-slate", soft: "bg-slate/15", hex: "#7d8aa0" },
  butter: { text: "text-butter", bg: "bg-butter", soft: "bg-butter/15", hex: "#e3c453" },
};
