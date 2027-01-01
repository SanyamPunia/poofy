import type { ReactNode } from "react";
import type { EffectName } from "@/lib/effects";
import type { FollowerName } from "@/lib/followers";

type MarkName = EffectName | FollowerName;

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

const MARKS: Record<MarkName, ReactNode> = {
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
  comet: (
    <>
      <path
        d="M6 48 C14 40 20 36 30 30"
        className="fill-none stroke-gold"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.35}
      />
      <path
        d="M16 42 C22 37 26 34 33 29"
        className="fill-none stroke-gold"
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.7}
      />
      <circle cx={36} cy={27} r={9} className="fill-gold" opacity={0.25} />
      <circle cx={36} cy={27} r={4} className="fill-gold" />
      <Pointer x={36} y={27} />
    </>
  ),
  ink: (
    <>
      {/* Thick where the hand slowed, thin where it sped up. */}
      <path
        d="M6 44 C12 30 20 48 28 36 C31 32 33 29 36 26 L37.5 27.5 C34 31 32 34 30 38 C22 52 12 36 8 46 Z"
        className="fill-slate"
      />
      <Pointer x={37} y={25} />
    </>
  ),
  stardust: (
    <>
      <path d={star(20, 38, 5)} className="fill-butter" />
      <path d={star(11, 46, 3.5)} className="fill-butter" opacity={0.7} />
      <path d={star(28, 46, 3)} className="fill-butter" opacity={0.55} />
      <path d={star(6, 34, 2.5)} className="fill-butter" opacity={0.45} />
      <Pointer x={30} y={26} />
    </>
  ),
  rope: (
    <>
      <path
        d="M28 26 C26 34 20 40 16 48"
        className="fill-none stroke-coral"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <circle cx={16} cy={49} r={4.5} className="fill-coral" />
      <Pointer x={28} y={24} />
    </>
  ),
  heartdust: (
    <>
      <path d={heart(12, 40, 9)} className="fill-rose" opacity={0.55} />
      <path d={heart(20, 28, 12)} className="fill-rose" />
      <Pointer x={30} y={26} />
    </>
  ),
  sprinkles: (
    <>
      {[
        { x: 12, y: 40, r: 30, c: "fill-pink" },
        { x: 20, y: 30, r: -25, c: "fill-amber" },
        { x: 9, y: 26, r: 60, c: "fill-sky" },
        { x: 24, y: 44, r: -50, c: "fill-mint" },
      ].map((b) => (
        <rect
          key={`${b.x}-${b.y}`}
          x={b.x - 2}
          y={b.y - 3.5}
          width={4}
          height={7}
          rx={1}
          transform={`rotate(${b.r} ${b.x} ${b.y})`}
          className={b.c}
        />
      ))}
      <Pointer x={30} y={24} />
    </>
  ),
  echo: (
    <>
      <g opacity={0.25}>
        <Pointer x={10} y={34} />
      </g>
      <g opacity={0.5}>
        <Pointer x={19} y={29} />
      </g>
      <Pointer x={28} y={24} />
    </>
  ),
  wake: (
    <>
      <ellipse
        cx={12}
        cy={44}
        rx={7}
        ry={5}
        className="fill-none stroke-teal"
        strokeWidth={1.5}
        opacity={0.4}
      />
      <ellipse
        cx={24}
        cy={38}
        rx={5}
        ry={3.5}
        className="fill-none stroke-teal"
        strokeWidth={2}
        opacity={0.7}
      />
      <ellipse
        cx={22}
        cy={27}
        rx={3}
        ry={2.2}
        className="fill-none stroke-teal"
        strokeWidth={2.5}
      />
      <Pointer x={30} y={24} />
    </>
  ),
  prism: (
    <>
      {[
        { d: "M6 48 C10 42 14 40 18 38", c: "stroke-sky" },
        { d: "M18 38 C22 36 24 34 27 31", c: "stroke-lilac" },
        { d: "M27 31 C29 29 30 27 31 25", c: "stroke-pink" },
      ].map((p, i) => (
        <path
          key={p.d}
          d={p.d}
          className={`fill-none ${p.c}`}
          strokeWidth={2 + i * 1.5}
          strokeLinecap="round"
        />
      ))}
      <Pointer x={31} y={24} />
    </>
  ),
  tail: (
    <>
      <path
        d="M30 26 C22 24 16 30 14 38 C12 46 18 50 22 46 C20 46 17 44 18 38 C19 32 24 29 30 28 Z"
        className="fill-lime"
      />
      <Pointer x={30} y={24} />
    </>
  ),
  chain: (
    <>
      {/* Dots that shrink and fade down the line, as the chain draws them. */}
      {[
        { x: 21, y: 21, r: 4.5, o: 0.95 },
        { x: 14, y: 26, r: 3.6, o: 0.75 },
        { x: 10, y: 34, r: 2.9, o: 0.55 },
        { x: 11, y: 42, r: 2.2, o: 0.4 },
      ].map((d) => (
        <circle
          key={`${d.x}-${d.y}`}
          cx={d.x}
          cy={d.y}
          r={d.r}
          className="fill-sky"
          opacity={d.o}
        />
      ))}
      <Pointer x={28} y={22} />
    </>
  ),
  swarm: (
    <>
      {[
        { x: 17, y: 16, rx: 4, ry: 2.6, a: -30, c: "fill-amber" },
        { x: 38, y: 13, rx: 3.4, ry: 2.4, a: 20, c: "fill-pink" },
        { x: 14, y: 32, rx: 3.2, ry: 2.4, a: 70, c: "fill-mint" },
        { x: 42, y: 30, rx: 3, ry: 2.2, a: -60, c: "fill-sky" },
        { x: 26, y: 9, rx: 2.6, ry: 2, a: 0, c: "fill-lilac" },
      ].map((d) => (
        <ellipse
          key={`${d.x}-${d.y}`}
          cx={d.x}
          cy={d.y}
          rx={d.rx}
          ry={d.ry}
          transform={`rotate(${d.a} ${d.x} ${d.y})`}
          className={d.c}
        />
      ))}
      <Pointer x={28} y={24} />
    </>
  ),
};

/**
 * How far to move each mark so the middle of its drawn bounds sits at the
 * middle of the 64 unit box. Each drawing keeps the pointer tip near (28, 28)
 * and puts the effect around it, so without this the marks sit off center
 * by up to 4 units, and by a different amount each. Measured with `getBBox()`
 * in the browser. Measure again after a drawing changes.
 */
const CENTER: Record<MarkName, readonly [number, number]> = {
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
  comet: [3.5, -1.5],
  ink: [3.0, -4.0],
  stardust: [7.8, -5.8],
  rope: [4.8, -6.8],
  heartdust: [5.3, -4.5],
  sprinkles: [7.0, -3.1],
  echo: [5.5, -8.0],
  wake: [7.0, -4.5],
  prism: [6.0, -4.0],
  tail: [2.7, -3.8],
  chain: [6.9, 1.6],
  swarm: [4.0, 5.5],
};

export function Mark({ name, className }: { name: MarkName; className?: string }) {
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
