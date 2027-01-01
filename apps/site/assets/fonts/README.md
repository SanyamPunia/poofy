# Site fonts

`app/fonts.ts` loads these files with `next/font/local`. Each font is Google's
variable latin file, with the full axes kept, cut with
[fontTools](https://github.com/fonttools/fonttools) into two files:

- `*-core.woff2`: ASCII plus nbsp, en and em dash, curly quotes and the
  ellipsis. Preloaded on every page.
- `*-extended.woff2`: the rest of Google's latin subset. It sits behind
  `unicode-range`, so a page downloads it only when it shows one of those
  characters.

The cut keeps the OpenType features that are on by default and drops the
others (`frac`, `numr`, `dnom`, `tnum`, `pnum`). No element turns those on.
It keeps glyph names, because Chrome draws small text differently without
them.

## Cut again

Get each source file from the Google Fonts CSS API. Take the `/* latin */`
`src` URL from:

- `https://fonts.googleapis.com/css2?family=Shantell+Sans:INFM,wght@0..100,300..800`
- `https://fonts.googleapis.com/css2?family=Figtree:wght@300..900`
- `https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800`

Then run, with `pip install fonttools brotli`:

```sh
FEAT="calt,ccmp,clig,curs,kern,liga,locl,mark,mkmk,rlig,rvrn,rclt"
CORE="U+0020-007E,U+00A0,U+2013-2014,U+2018-2019,U+201C-201D,U+2026"
EXT="U+0000-001F,U+007F-009F,U+00A1-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-2012,U+2015-2017,U+201A-201B,U+201E-2025,U+2027-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
for n in shantell figtree jetbrains; do
  pyftsubset "$n.woff2" --unicodes="$CORE" --layout-features="$FEAT" \
    --glyph-names --flavor=woff2 --output-file="$n-core.woff2"
  pyftsubset "$n.woff2" --unicodes="$EXT" --layout-features="$FEAT" \
    --glyph-names --flavor=woff2 --output-file="$n-extended.woff2"
done
```

`CORE` and `EXT` must match the `unicode-range` values in `app/fonts.ts`.
A new OpenType feature on any element (for example `tabular-nums` on body
text) needs its tag in `FEAT` and a new cut.

The fonts are under the SIL Open Font License 1.1.
