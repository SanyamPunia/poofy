import { describe, expect, test } from "vitest";
import { poofy } from "../src";
import { getRuntime } from "../src/core/scheduler";
import { dot } from "./fixtures/dot";
import { click, element, pointer, track, useTestRuntime } from "./helpers";

useTestRuntime();
const live = () => getRuntime().entries.length;

describe("down", () => {
  test("fires on primary pointerdown", () => {
    const el = element();
    track(poofy(dot, { on: "down", target: el }));
    pointer("pointerdown", el);
    expect(live()).toBe(1);
  });

  test("ignores other buttons", () => {
    const el = element();
    track(poofy(dot, { on: "down", target: el }));
    pointer("pointerdown", el, { button: 2 });
    expect(live()).toBe(0);
  });

  test("passes the event position", () => {
    const el = element();
    const points: number[][] = [];
    track(
      poofy(
        {
          ...dot,
          create: (p, o, env) => {
            points.push([p.x, p.y]);
            return dot.create(p, o, env);
          },
        },
        { on: "down", target: el },
      ),
    );
    pointer("pointerdown", el, { clientX: 12, clientY: 34 });
    expect(points).toEqual([[12, 34]]);
  });
});

describe("click", () => {
  test("fires on a single click", () => {
    const el = element();
    track(poofy(dot, { on: "click", target: el }));
    click(el);
    expect(live()).toBe(1);
  });

  test("skips keyboard and scripted clicks (detail 0)", () => {
    const el = element();
    track(poofy(dot, { on: "click", target: el }));
    click(el, { detail: 0 });
    el.click();
    expect(live()).toBe(0);
  });

  test("skips the second click of a double click", () => {
    const el = element();
    track(poofy(dot, { on: "click", target: el }));
    click(el, { detail: 1 });
    click(el, { detail: 2 });
    expect(live()).toBe(1);
  });

  test("takes pointerType from the last pointerdown when the click has none", () => {
    const el = element();
    track(poofy(dot, { on: "click", target: el, pointerTypes: ["touch"] }));
    pointer("pointerdown", el, { pointerType: "touch" });
    // A plain MouseEvent has no pointerType, like older Safari.
    click(el);
    expect(live()).toBe(1);
    pointer("pointerdown", el, { pointerType: "mouse" });
    click(el);
    expect(live()).toBe(1);
  });
});

describe("targets", () => {
  test("window target receives events from anywhere", () => {
    const el = element();
    track(poofy(dot, { on: "down" }));
    pointer("pointerdown", el);
    pointer("pointerdown", document.body);
    expect(live()).toBe(2);
  });

  test("element target ignores events outside it", () => {
    const el = element();
    const other = element();
    track(poofy(dot, { on: "down", target: el }));
    pointer("pointerdown", other);
    expect(live()).toBe(0);
  });

  test("selector target delegates, including elements added later", () => {
    track(poofy(dot, { on: "down", target: ".hot" }));
    const later = element('<div class="hot"><span>inner</span></div>');
    pointer("pointerdown", later.firstElementChild as Element);
    pointer("pointerdown", element("<div>cold</div>"));
    expect(live()).toBe(1);
  });
});

describe("pointerTypes", () => {
  test("filters by pointer type", () => {
    const el = element();
    track(poofy(dot, { on: "down", target: el, pointerTypes: ["pen"] }));
    pointer("pointerdown", el, { pointerType: "mouse" });
    pointer("pointerdown", el, { pointerType: "pen" });
    expect(live()).toBe(1);
  });
});

test("an array of triggers binds each one", () => {
  const el = element();
  track(poofy(dot, { on: ["down", "click"], target: el }));
  pointer("pointerdown", el);
  click(el);
  expect(live()).toBe(2);
});
