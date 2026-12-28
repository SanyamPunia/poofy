import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { NAME, TAGLINE } from "@/lib/constants";

export const alt = `${NAME}: ${TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The image renderer cannot read CSS variables, so these copy the light
// theme in app/globals.css: bg, ink and the pink mark hue.
const BG = "#fbfaf7";
const INK = "#252324";
const PINK = "#ec8fb0";

/** The site's pop mark: the pointer with three burst strokes at its tip. */
function Mark() {
  return (
    <svg width="220" height="220" viewBox="-4 -2 64 64" aria-hidden="true">
      <path
        d="M20 18 L12 10 M27 15 L26 4 M17 25 L6 24"
        fill="none"
        stroke={PINK}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        transform="translate(26 24) scale(1.55)"
        d="M0 0 L0 19 L5 14.5 L8.5 22 L12 20.5 L8.6 13.2 L15 13.2 Z"
        fill={INK}
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default async function OpengraphImage(): Promise<ImageResponse> {
  const display = await readFile(join(process.cwd(), "assets/shantell-sans-600.ttf"));
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
        background: BG,
      }}
    >
      <Mark />
      <div
        style={{
          fontFamily: "Shantell Sans",
          fontSize: 200,
          lineHeight: 1,
          color: INK,
          letterSpacing: "-0.02em",
        }}
      >
        {NAME}
      </div>
    </div>,
    {
      ...size,
      fonts: [{ name: "Shantell Sans", data: display, weight: 600, style: "normal" }],
    },
  );
}
