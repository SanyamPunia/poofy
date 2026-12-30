// Offset the color a little from the ink, like a hand-printed sticker.
const STAR = "M17 6 Q19 21 32 23 Q20 25 17 40 Q15 26 3 23 Q15 21 17 6Z";
const PAD =
  "M16 10 Q22 12 28 10 C36 8 39 14 41 30 C42 39 36 39 29 30 Q23 29 15 30 C8 39 1 38 3 29 C5 13 8 8 16 10Z";

const ART = {
  sparkles: (
    <g transform="rotate(7 22 22)">
      <path d={STAR} transform="translate(3 1)" className="fill-pink" stroke="none" />
      <path d={STAR} />
      <path
        d="M33 3 Q34 10 40 11 Q34 12 33 19 Q32 12 26 11 Q32 10 33 3Z"
        className="fill-amber"
      />
      <path d="M32 31v6m-3-3h6" />
    </g>
  ),
  gamepad: (
    <g transform="rotate(-10 22 22)">
      <path d={PAD} transform="translate(2 2)" className="fill-mint" stroke="none" />
      <path d={PAD} />
      <path d="M10 21h8m-4-4v8" strokeWidth="2.6" />
      <circle cx="28" cy="23" r="1.8" className="fill-ink" stroke="none" />
      <circle cx="33" cy="19" r="1.8" className="fill-ink" stroke="none" />
    </g>
  ),
  book: (
    <g transform="rotate(7 22 22)">
      <path
        d="M11 6H35V38H11Q7 38 7 34V10Q7 6 11 6Z"
        transform="translate(2 1)"
        className="fill-sky"
        stroke="none"
      />
      <path d="M7 34V10Q7 6 11 6H35V30H11A4 4 0 0 0 11 38H35M33 30V38" />
      <path d="M13 34H32M13 7V29M19 14H29M19 19H25" />
    </g>
  ),
};

export type MenuMarkName = keyof typeof ART;

export function MenuMark({ name }: { name: MenuMarkName }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-10 shrink-0"
    >
      {ART[name]}
    </svg>
  );
}
