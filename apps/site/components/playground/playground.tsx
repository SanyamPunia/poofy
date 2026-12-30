"use client";

import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import { usePoofy } from "@poofy/react";
import { useSearchParams } from "next/navigation";
import type { Trigger } from "poofy";
import { useMemo, useState } from "react";
import { TextMorph } from "torph/react";
import { MarkSwap } from "@/components/site/mark-swap";
import { Mark } from "@/components/site/marks";
import { Button } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { CodeBlock } from "@/components/ui/code-block";
import { Slider } from "@/components/ui/slider";
import { EFFECTS, type EffectName, getEffect } from "@/lib/effects";
import { HUE } from "@/lib/hue";
import { OPTION_DOCS } from "@/lib/options";
import { snippet } from "@/lib/snippet";
import { cueOf, isTrigger, TRIGGERS } from "@/lib/triggers";
import { cn } from "@/lib/utils";

type Options = Record<string, unknown>;

const SWATCHES = [
  { label: "Current color", value: "currentColor" },
  { label: "Pink", value: "#ec8fb0" },
  { label: "Amber", value: "#efb45c" },
  { label: "Mint", value: "#74c2a1" },
  { label: "Sky", value: "#82b5e0" },
  { label: "Lilac", value: "#a596d8" },
  { label: "Coral", value: "#f2937a" },
];

const PALETTES: { label: string; value: readonly string[] }[] = [
  { label: "Party", value: ["#ec8fb0", "#efb45c", "#74c2a1", "#a596d8", "#82b5e0"] },
  { label: "Gold", value: ["#f5b942", "#f59e0b", "#fbbf24"] },
  { label: "Sea", value: ["#82b5e0", "#74c2a1", "#a5d8e6"] },
  { label: "Pad color", value: ["currentColor"] },
];

/** A slider range from the default alone, so every number option gets one. */
function range(value: number): { min: number; max: number; step: number } {
  if (value <= 1) return { min: 0, max: 1, step: 0.01 };
  const max = Math.max(Math.round(value * 3), 10);
  return { min: 0, max, step: Number.isInteger(value) ? 1 : 0.1 };
}

/** Reads the options the URL changes, typed by the defaults. */
function fromParams(params: URLSearchParams, defaults: Options): Options {
  const out: Options = {};
  for (const [key, base] of Object.entries(defaults)) {
    const raw = params.get(key);
    if (raw === null) continue;
    // Clamped to the slider's range, so a shared link cannot ask for a
    // million particles and freeze the tab.
    if (typeof base === "number" && Number.isFinite(Number(raw))) {
      const r = range(base);
      out[key] = Math.min(Math.max(Number(raw), r.min), r.max);
    } else if (typeof base === "string") out[key] = raw;
    else if (Array.isArray(base) && typeof base[0] === "number") {
      // Number lists such as sizes keep only real numbers. A list with none
      // left keeps the default.
      const list = raw.split(",").map(Number).filter(Number.isFinite);
      if (list.length > 0) out[key] = list;
    } else if (Array.isArray(base)) out[key] = raw.split(",");
  }
  return out;
}

/** Writes the state to the URL without a navigation, so a reload or a shared link lands here. */
function writeUrl(name: EffectName, trigger: Trigger, changed: Options): void {
  const params = new URLSearchParams({ effect: name, on: trigger });
  for (const [k, v] of Object.entries(changed))
    params.set(k, Array.isArray(v) ? v.join(",") : String(v));
  window.history.replaceState(null, "", `?${params.toString()}`);
}

const LABEL = "font-display text-small font-medium text-ink-muted";

export function Playground() {
  const params = useSearchParams();
  const initial = getEffect(params.get("effect"));
  const [name, setName] = useState<EffectName>(initial.name);
  const [trigger, setTrigger] = useState<Trigger>(() => {
    const on = params.get("on");
    return isTrigger(on) ? on : initial.trigger;
  });
  const [changed, setChanged] = useState<Options>(() =>
    fromParams(params, initial.effect.defaults),
  );

  const entry = getEffect(name);
  const defaults = entry.effect.defaults as Options;
  const merged = useMemo(() => ({ ...defaults, ...changed }), [defaults, changed]);

  const ref = usePoofy<object, HTMLDivElement>(entry.effect, {
    on: trigger,
    options: changed,
  });

  const update = (next: { name?: EffectName; trigger?: Trigger; changed?: Options }) => {
    const n = next.name ?? name;
    // A new effect has different options, so its changes start empty.
    const c = next.changed ?? (next.name ? {} : changed);
    const t = next.trigger ?? (next.name ? getEffect(n).trigger : trigger);
    setName(n);
    setTrigger(t);
    setChanged(c);
    writeUrl(n, t, c);
  };

  const setOption = (key: string, value: unknown) => {
    const c = { ...changed };
    if (JSON.stringify(value) === JSON.stringify(defaults[key])) delete c[key];
    else c[key] = value;
    update({ changed: c });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      {/* The pad stays in view while the controls scroll: beside them on wide
          screens, and as a short strip under the header on phones. There it
          has a page-colored backing, so controls scrolling under the header
          never show between the two. self-start: a grid item stretched to
          the row's height has no room to stick. */}
      <div className="sticky top-16 z-10 self-start -mx-5 bg-bg/90 px-5 pt-2 pb-3 backdrop-blur-md sm:-mx-8 sm:px-8 lg:top-20 lg:mx-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <div
          ref={ref}
          data-fx-pad=""
          className={cn(
            "paper flex h-[clamp(7rem,22svh,10rem)] min-w-0 max-lg:[@media(max-height:30rem)]:h-16 max-lg:[@media(max-height:30rem)]:flex-row cursor-pointer select-none flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl bg-raised shadow-soft ring-1 ring-stroke lg:h-[min(70svh,36rem)] lg:gap-4 lg:rounded-[2rem] lg:shadow-none [&_*]:pointer-events-none",
            HUE[entry.hue].text,
          )}
        >
          <MarkSwap
            name={entry.name}
            className="size-14 max-lg:[@media(max-height:30rem)]:size-10 lg:size-28"
          />
          <TextMorph
            as="p"
            className="font-display text-body font-medium text-ink lg:text-lead"
          >
            {cueOf(trigger)}
          </TextMorph>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-5 rounded-3xl bg-surface p-3 sm:gap-6 sm:rounded-[2rem] sm:p-5">
        <fieldset className="flex w-full min-w-0 flex-col gap-3">
          <legend className={cn(LABEL, "mb-3")}>Effect</legend>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {EFFECTS.map((e) => (
              <Choice
                key={e.name}
                group="pg-effect"
                selected={e.name === name}
                onSelect={() => update({ name: e.name })}
              >
                <Mark name={e.name} className="size-7 max-[20rem]:size-5" />
                {e.name}
              </Choice>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex w-full min-w-0 flex-col gap-3">
          <legend className={cn(LABEL, "mb-3")}>Trigger</legend>
          <div className="flex flex-wrap gap-1.5">
            {TRIGGERS.map((t) => (
              <Choice
                key={t.name}
                look="chip"
                group="pg-trigger"
                selected={t.name === trigger}
                onSelect={() => update({ trigger: t.name })}
              >
                {t.name}
              </Choice>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex w-full min-w-0 flex-col gap-4">
          <div className="flex items-center justify-between">
            <legend className={LABEL}>Options</legend>
            <Button
              size="sm"
              variant="ghost"
              disabled={Object.keys(changed).length === 0}
              onClick={() => update({ changed: {} })}
            >
              <ArrowCounterClockwiseIcon weight="bold" className="size-4" />
              Reset
            </Button>
          </div>
          {Object.entries(defaults).map(([key, base]) => (
            <OptionControl
              key={`${name}-${key}`}
              name={key}
              currentBg={HUE[entry.hue].bg}
              tone={HUE[entry.hue].text}
              hint={OPTION_DOCS[name][key] ?? ""}
              base={base}
              value={merged[key]}
              onChange={(v) => setOption(key, v)}
            />
          ))}
        </fieldset>

        <CodeBlock
          files={[
            {
              id: "js",
              label: "JavaScript",
              code: snippet(name, trigger, changed, "js"),
            },
            {
              id: "react",
              label: "React",
              code: snippet(name, trigger, changed, "react"),
            },
          ]}
        />
      </div>
    </div>
  );
}

interface OptionControlProps {
  name: string;
  /** The fill for a currentColor swatch: the pad's color, which is the effect's hue. */
  currentBg: string;
  /** The effect hue as a text class, for the slider fill. */
  tone: string;
  hint: string;
  base: unknown;
  value: unknown;
  onChange: (value: unknown) => void;
}

function OptionControl({
  name,
  currentBg,
  tone,
  hint,
  base,
  value,
  onChange,
}: OptionControlProps) {
  const id = `opt-${name}`;
  const head = (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-mono text-small text-ink">
          {name}
        </label>
        {typeof base === "number" ? (
          <TextMorph
            as="span"
            className="min-w-10 rounded-full bg-raised px-2 py-0.5 text-center font-mono text-tiny tabular-nums text-ink-secondary ring-1 ring-stroke"
          >
            {String(value)}
          </TextMorph>
        ) : null}
      </div>
      {hint ? <p className="text-tiny text-ink-muted">{hint}</p> : null}
    </div>
  );

  if (typeof base === "number") {
    const r = range(base);
    return (
      <div className="flex flex-col gap-2">
        {head}
        <Slider
          id={id}
          min={r.min}
          max={r.max}
          step={r.step}
          value={Number(value)}
          onChange={onChange}
          tone={tone}
        />
      </div>
    );
  }

  if (
    typeof base === "string" &&
    (name === "color" || base.startsWith("#") || base === "currentColor")
  ) {
    return (
      <div className="flex flex-col gap-2">
        {head}
        <fieldset id={id} aria-label={name} className="flex min-w-0 flex-wrap gap-2">
          {SWATCHES.map((s) => (
            <button
              key={s.value}
              type="button"
              data-cuelume-select=""
              aria-pressed={value === s.value}
              aria-label={s.label}
              title={s.label}
              onClick={() => onChange(s.value)}
              className={cn(
                "focus-ring size-7 cursor-pointer rounded-full ring-offset-2 ring-offset-surface transition-all duration-200 active:scale-[0.98]",
                value === s.value ? "ring-2 ring-ink" : "ring-1 ring-stroke-strong",
                s.value === "currentColor" && currentBg,
              )}
              style={s.value === "currentColor" ? undefined : { background: s.value }}
            />
          ))}
        </fieldset>
      </div>
    );
  }

  if (name === "colors") {
    const current = JSON.stringify(value);
    return (
      <div className="flex flex-col gap-2">
        {head}
        <fieldset id={id} aria-label={name} className="flex min-w-0 flex-wrap gap-2">
          {PALETTES.map((p) => (
            <button
              key={p.label}
              type="button"
              data-cuelume-select=""
              aria-pressed={current === JSON.stringify(p.value)}
              onClick={() => onChange(p.value)}
              className={cn(
                "focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-raised px-2.5 font-display text-small transition-all duration-200 active:scale-[0.98]",
                current === JSON.stringify(p.value)
                  ? "text-ink ring-2 ring-ink"
                  : "text-ink-secondary ring-1 ring-stroke",
              )}
            >
              <span className="flex">
                {p.value.map((c) => (
                  <span
                    key={c}
                    aria-hidden="true"
                    className={cn(
                      "-ml-1 size-3.5 rounded-full ring-2 ring-raised first:ml-0",
                      c === "currentColor" && currentBg,
                    )}
                    style={c === "currentColor" ? undefined : { background: c }}
                  />
                ))}
              </span>
              {p.label}
            </button>
          ))}
        </fieldset>
      </div>
    );
  }

  if (name === "text") {
    return (
      <div className="flex flex-col gap-1.5">
        {head}
        <input
          id={id}
          type="text"
          value={String(value)}
          maxLength={12}
          placeholder="+1"
          onChange={(e) => onChange(e.target.value)}
          className="focus-ring h-10 rounded-full bg-raised px-4 font-display text-small text-ink ring-1 ring-stroke transition-all duration-200 placeholder:text-small placeholder:text-ink-muted"
        />
      </div>
    );
  }

  // Sizes and fonts stay at their defaults here. The docs list them.
  return null;
}
