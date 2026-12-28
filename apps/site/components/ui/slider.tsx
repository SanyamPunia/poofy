"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface SliderProps {
  id: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  /** A text color class. The filled part of the track uses it as currentColor. */
  tone?: string;
  className?: string;
}

/** A native range input, styled by `.range` in globals.css, so keys and screen readers work as usual. */
export function Slider({
  id,
  min,
  max,
  step,
  value,
  onChange,
  tone,
  className,
}: SliderProps) {
  const fill = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return (
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ "--fill": `${fill}%` } as CSSProperties}
      className={cn("range w-full", tone, className)}
    />
  );
}
