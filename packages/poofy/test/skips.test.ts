import { afterEach, describe, expect, test, vi } from "vitest";
import { CONTROLS, poofy } from "../src";
import { getRuntime } from "../src/core/scheduler";
import { dot } from "./fixtures/dot";
import { element, pointer, track, useTestRuntime } from "./helpers";

useTestRuntime();
const live = () => getRuntime().entries.length;

afterEach(() => vi.restoreAllMocks());

function fakeMedia(active: string) {
  const real = window.matchMedia.bind(window);
  vi.spyOn(window, "matchMedia").mockImplementation((query) =>
    query.includes(active)
      ? ({ ...real(query), matches: true } as MediaQueryList)
      : real(query),
  );
}

describe("default skips", () => {
  test("modifier keys", () => {
    const el = element();
    track(poofy(dot, { on: "down", target: el }));
    pointer("pointerdown", el, { metaKey: true });
    pointer("pointerdown", el, { ctrlKey: true });
    pointer("pointerdown", el, { altKey: true });
    expect(live()).toBe(0);
    pointer("pointerdown", el, { shiftKey: true });
    expect(live()).toBe(1);
  });

  test("defaultPrevented", () => {
    const host = element("<div><button>x</button></div>");
    const button = host.firstElementChild as HTMLElement;
    button.addEventListener("pointerdown", (e) => e.preventDefault());
    track(poofy(dot, { on: "down", target: host }));
    pointer("pointerdown", button);
    expect(live()).toBe(0);
  });

  test("text selection", () => {
    const el = element("<p>select me please</p>");
    const range = document.createRange();
    range.selectNodeContents(el);
    getSelection()?.addRange(range);
    track(poofy(dot, { on: "down", target: el }));
    pointer("pointerdown", el);
    expect(live()).toBe(0);
  });

  test("reduced motion", () => {
    fakeMedia("prefers-reduced-motion");
    const el = element();
    track(poofy(dot, { on: "down", target: el }));
    pointer("pointerdown", el);
    expect(live()).toBe(0);
  });

  test("forced colors", () => {
    fakeMedia("forced-colors");
    const el = element();
    track(poofy(dot, { on: "down", target: el }));
    pointer("pointerdown", el);
    expect(live()).toBe(0);
  });
});

describe("turning skips off", () => {
  test("each rule can be turned off", () => {
    fakeMedia("prefers-reduced-motion");
    const el = element();
    track(
      poofy(dot, {
        on: "down",
        target: el,
        skip: { modifiers: false, reducedMotion: false },
      }),
    );
    pointer("pointerdown", el, { metaKey: true });
    expect(live()).toBe(1);
  });
});

describe("filter", () => {
  test("false skips the event", () => {
    const host = element("<div><button>b</button><span>s</span></div>");
    track(
      poofy(dot, {
        on: "down",
        target: host,
        filter: (e) => !(e.target as Element).closest(CONTROLS),
      }),
    );
    pointer("pointerdown", host.querySelector("button") as Element);
    pointer("pointerdown", host.querySelector("span") as Element);
    expect(live()).toBe(1);
  });
});
