import localFont from "next/font/local";

// Each font keeps its full axes, so text renders the same as it did with
// next/font/google. Pinning an axis rounds the outlines and moves glyph edges
// by a pixel. The cut drops the OpenType features that are off by default and
// splits Google's latin subset into two files of one family. The core file
// holds ASCII plus curly quotes, dashes and the ellipsis, and is preloaded.
// The extended file holds the rest behind unicode-range, so a page downloads
// it only when it shows one of those characters. Each extended call names the
// core call's family, so the two files join. Font loader options must be
// literals, so the ranges repeat. assets/fonts/README.md has the cut commands.
//
// The fallbacks keep the metrics next/font/google made for the full fonts.
// They live in globals.css, because metrics measured from a cut file differ.

export const shantell = localFont({
  src: "../assets/fonts/shantell-core.woff2",
  weight: "300 800",
  variable: "--font-shantell",
  adjustFontFallback: false,
  fallback: ["Shantell Sans Fallback"],
  declarations: [
    {
      prop: "unicode-range",
      value: "U+0020-007E,U+00A0,U+2013-2014,U+2018-2019,U+201C-201D,U+2026",
    },
  ],
});

export const shantellExtended = localFont({
  src: "../assets/fonts/shantell-extended.woff2",
  weight: "300 800",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "shantell" },
    {
      prop: "unicode-range",
      value:
        "U+0000-001F,U+007F-009F,U+00A1-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-2012,U+2015-2017,U+201A-201B,U+201E-2025,U+2027-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    },
  ],
});

export const figtree = localFont({
  src: "../assets/fonts/figtree-core.woff2",
  weight: "300 900",
  variable: "--font-figtree",
  adjustFontFallback: false,
  fallback: ["Figtree Fallback"],
  declarations: [
    {
      prop: "unicode-range",
      value: "U+0020-007E,U+00A0,U+2013-2014,U+2018-2019,U+201C-201D,U+2026",
    },
  ],
});

export const figtreeExtended = localFont({
  src: "../assets/fonts/figtree-extended.woff2",
  weight: "300 900",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "figtree" },
    {
      prop: "unicode-range",
      value:
        "U+0000-001F,U+007F-009F,U+00A1-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-2012,U+2015-2017,U+201A-201B,U+201E-2025,U+2027-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    },
  ],
});

export const jetbrains = localFont({
  src: "../assets/fonts/jetbrains-core.woff2",
  weight: "100 800",
  variable: "--font-jetbrains",
  adjustFontFallback: false,
  fallback: ["JetBrains Mono Fallback"],
  declarations: [
    {
      prop: "unicode-range",
      value: "U+0020-007E,U+00A0,U+2013-2014,U+2018-2019,U+201C-201D,U+2026",
    },
  ],
});

export const jetbrainsExtended = localFont({
  src: "../assets/fonts/jetbrains-extended.woff2",
  weight: "100 800",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "jetbrains" },
    {
      prop: "unicode-range",
      value:
        "U+0000-001F,U+007F-009F,U+00A1-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-2012,U+2015-2017,U+201A-201B,U+201E-2025,U+2027-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    },
  ],
});
