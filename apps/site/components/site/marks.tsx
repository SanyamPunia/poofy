import type { ReactNode } from "react";
import type { EffectName } from "@/lib/effects";

/**
 * Each mark is a pointer with its effect frozen around the tip, so the
 * picture shows what the effect does. Drawn on a 64 unit grid.
 */

/** The classic arrow, tip at (x, y). */
function Pointer({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M0 0 L0 19 L5 14.5 L8.5 22 L12 20.5 L8.6 13.2 L15 13.2 Z"
      className="fill-ink stroke-raised"
      strokeWidth={2.5}
      strokeLinejoin="round"
      paintOrder="stroke"
    />
  );
}

/** A four-point star, the same shape the sparkle effect draws. */
function star(cx: number, cy: number, r: number): string {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`;
}

/** A heart of width `s` centred on cx, cy, the same shape the hearts effect draws. */
function heart(cx: number, cy: number, s: number): string {
  const h = s / 2;
  return `M${cx} ${cy + h * 0.9} C${cx - h * 1.1} ${cy + h * 0.1} ${cx - h} ${cy - h * 0.9} ${cx} ${cy - h * 0.35} C${cx + h} ${cy - h * 0.9} ${cx + h * 1.1} ${cy + h * 0.1} ${cx} ${cy + h * 0.9} Z`;
}

function Svg({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const CONFETTI = [
  { x: 14, y: 16, r: 20, c: "fill-pink" },
  { x: 28, y: 8, r: -15, c: "fill-amber" },
  { x: 42, y: 13, r: 35, c: "fill-mint" },
  { x: 11, y: 31, r: -30, c: "fill-sky" },
  { x: 47, y: 28, r: 10, c: "fill-lilac" },
  { x: 20, y: 44, r: 40, c: "fill-amber" },
];

const MARKS: Record<EffectName, ReactNode> = {
  confetti: (
    <>
      {CONFETTI.map((p) => (
        <rect
          key={`${p.x}-${p.y}`}
          x={p.x - 2.75}
          y={p.y - 2.75}
          width={5.5}
          height={5.5}
          rx={1.25}
          transform={`rotate(${p.r} ${p.x} ${p.y})`}
          className={p.c}
        />
      ))}
      <Pointer x={28} y={26} />
    </>
  ),
  ripple: (
    <>
      <circle
        cx={28}
        cy={26}
        r={19}
        className="fill-none stroke-sky"
        strokeWidth={2}
        opacity={0.45}
      />
      <circle cx={28} cy={26} r={11} className="fill-none stroke-sky" strokeWidth={3.5} />
      <Pointer x={28} y={26} />
    </>
  ),
  sparkle: (
    <>
      <path d={star(16, 14, 8)} className="fill-amber" />
      <path d={star(40, 12, 5)} className="fill-amber" opacity={0.75} />
      <path d={star(12, 34, 4)} className="fill-amber" opacity={0.6} />
      <Pointer x={28} y={28} />
    </>
  ),
  pop: (
    <>
      <text
        x={31}
        y={22}
        textAnchor="middle"
        className="fill-mint font-display"
        fontSize={20}
        fontWeight={700}
      >
        +1
      </text>
      <Pointer x={26} y={30} />
    </>
  ),
  trail: (
    <>
      {[
        { d: "M6 50 C10 40 18 44 22 38", w: 1.5, o: 0.35 },
        { d: "M22 38 C26 32 30 36 34 30", w: 3, o: 0.6 },
        { d: "M34 30 C37 26 38 24 39 22", w: 4.5, o: 1 },
      ].map((s) => (
        <path
          key={s.d}
          d={s.d}
          className="fill-none stroke-lilac"
          strokeWidth={s.w}
          strokeLinecap="round"
          opacity={s.o}
        />
      ))}
      <Pointer x={39} y={22} />
    </>
  ),
  charge: (
    <>
      <circle
        cx={28}
        cy={28}
        r={17}
        className="fill-none stroke-coral"
        strokeWidth={4}
        opacity={0.22}
      />
      {/* Three quarters of the ring: the hold is most of the way to full. */}
      <path
        d="M28 11 A17 17 0 1 1 11 28"
        className="fill-none stroke-coral"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Pointer x={28} y={28} />
    </>
  ),
  poof: (
    <>
      {/* One fill for the whole cloud, as the effect draws it. */}
      <path
        d="M10 24 a7 7 0 0 1 4 -12 a8 8 0 0 1 14 -2 a7 7 0 0 1 8 9 a6 6 0 0 1 -4 9 h-18 a5 5 0 0 1 -4 -4 Z"
        className="fill-smoke"
        opacity={0.75}
      />
      <Pointer x={30} y={30} />
    </>
  ),
  burst: (
    <>
      {[-90, -45, -135, 180, 135, 0].map((deg) => {
        const a = (deg * Math.PI) / 180;
        const c = Math.cos(a);
        const s = Math.sin(a);
        return (
          <path
            key={deg}
            d={`M${28 + c * 8} ${28 + s * 8} L${28 + c * 17} ${28 + s * 17}`}
            className="stroke-lime"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        );
      })}
      <Pointer x={28} y={28} />
    </>
  ),
  hearts: (
    <>
      <path d={heart(17, 16, 14)} className="fill-rose" />
      <path d={heart(36, 10, 9)} className="fill-rose" opacity={0.6} />
      <Pointer x={28} y={28} />
    </>
  ),
  bubbles: (
    <>
      {[
        { x: 18, y: 18, r: 6, o: 1 },
        { x: 32, y: 10, r: 4, o: 0.75 },
        { x: 12, y: 6, r: 3, o: 0.5 },
      ].map((b) => (
        <circle
          key={`${b.x}-${b.y}`}
          cx={b.x}
          cy={b.y}
          r={b.r}
          className="fill-none stroke-teal"
          strokeWidth={2.5}
          opacity={b.o}
        />
      ))}
      <Pointer x={28} y={28} />
    </>
  ),
};

/** The mark for one effect. */
/**
 * How far to move each mark so the middle of its drawn bounds sits at the
 * middle of the 64 unit box. Each drawing keeps the pointer tip near (28, 28)
 * and puts the effect around it, so without this the marks sit off center
 * by up to 4 units, and by a different amount each. Measured with `getBBox()`
 * in the browser. Measure again after a drawing changes.
 */
const CENTER: Record<EffectName, readonly [number, number]> = {
  confetti: [3.3, 5.7],
  ripple: [4.0, 4.5],
  sparkle: [5.5, 4.0],
  pop: [1.0, 5.3],
  trail: [2.0, -4.0],
  charge: [4.0, 1.5],
  poof: [5.6, 2.6],
  burst: [4.0, 1.5],
  hearts: [4.8, 3.1],
  bubbles: [6.0, 5.5],
};

export function Mark({ name, className }: { name: EffectName; className?: string }) {
  const [dx, dy] = CENTER[name];
  return (
    <Svg className={className}>
      <g transform={`translate(${dx} ${dy})`}>{MARKS[name]}</g>
    </Svg>
  );
}

/** The logo: a pointer with a three-line click burst at the tip. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path
        d="M20 18 L12 10 M27 15 L26 4 M17 25 L6 24"
        className="stroke-pink"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <g transform="translate(26 24) scale(1.55) translate(-26 -24)">
        <Pointer x={26} y={24} />
      </g>
    </Svg>
  );
}
