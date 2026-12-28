import { describe, expect, test } from "vitest";
import { poofy } from "../src";
import { recorder, types } from "./fixtures/recorder";
import { element, pointer, track, useTestRuntime } from "./helpers";

useTestRuntime();

function mouse(type: string, target: EventTarget, init: MouseEventInit = {}): void {
  target.dispatchEvent(
    new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: 50,
      clientY: 50,
      ...init,
    }),
  );
}

test("up fires on primary pointerup", () => {
  const el = element();
  const { effect, log } = recorder("burst");
  track(poofy(effect, { on: "up", target: el }));
  pointer("pointerup", el, { button: 2 });
  pointer("pointerup", el);
  expect(types(log)).toEqual(["create"]);
  expect(log[0]?.point.trigger).toBe("up");
});

test("dblclick fires on the native double click", () => {
  const el = element();
  const { effect, log } = recorder("burst");
  track(poofy(effect, { on: "dblclick", target: el }));
  mouse("dblclick", el, { detail: 2 });
  expect(types(log)).toEqual(["create"]);
});

test("click and dblclick together fire once for each click and once for the double", () => {
  const el = element();
  const { effect, log } = recorder("burst");
  track(poofy(effect, { on: ["click", "dblclick"], target: el }));
  mouse("click", el, { detail: 1 });
  mouse("click", el, { detail: 2 });
  mouse("dblclick", el, { detail: 2 });
  expect(log.map((c) => c.point.trigger)).toEqual(["click", "dblclick"]);
});

describe("rightclick", () => {
  test("fires after a secondary press, at the press position", () => {
    const el = element();
    const { effect, log } = recorder("burst");
    track(poofy(effect, { on: "rightclick", target: el }));
    pointer("pointerdown", el, { button: 2, clientX: 11, clientY: 22 });
    mouse("contextmenu", el, { button: 2, clientX: 99, clientY: 99 });
    expect(log.map((c) => [c.point.x, c.point.y])).toEqual([[11, 22]]);
  });

  test("skips the menu key, which has no press before it", () => {
    const el = element();
    const { effect, log } = recorder("burst");
    track(poofy(effect, { on: "rightclick", target: el }));
    mouse("contextmenu", el);
    expect(log).toEqual([]);
  });

  test("allows macOS ctrl+click past the modifier skip", () => {
    const el = element();
    const { effect, log } = recorder("burst");
    track(poofy(effect, { on: ["rightclick", "down"], target: el }));
    pointer("pointerdown", el, { button: 0, ctrlKey: true });
    mouse("contextmenu", el, { ctrlKey: true });
    // `down` still skips the ctrl press.
    expect(log.map((c) => c.point.trigger)).toEqual(["rightclick"]);
  });

  test("fires after a touch long-press", () => {
    const el = element();
    const { effect, log } = recorder("burst");
    track(poofy(effect, { on: "rightclick", target: el }));
    pointer("pointerdown", el, { pointerType: "touch" });
    mouse("contextmenu", el);
    expect(log[0]?.point.pointerType).toBe("touch");
  });

  test("skips a menu that opens long after a mouse press", async () => {
    const el = element();
    const { effect, log } = recorder("burst");
    track(poofy(effect, { on: "rightclick", target: el }));
    pointer("pointerdown", el, { button: 2 });
    await new Promise((r) => setTimeout(r, 650));
    mouse("contextmenu", el);
    expect(log).toEqual([]);
  });
});

describe("enter and leave", () => {
  test("element target", () => {
    const el = element();
    const { effect, log } = recorder("burst");
    track(poofy(effect, { on: ["enter", "leave"], target: el }));
    pointer("pointerenter", el, { bubbles: false });
    pointer("pointerleave", el, { bubbles: false });
    expect(log.map((c) => c.point.trigger)).toEqual(["enter", "leave"]);
  });

  test("window target uses the root element", () => {
    const { effect, log } = recorder("burst");
    track(poofy(effect, { on: "leave" }));
    pointer("pointerleave", document.documentElement, { bubbles: false });
    expect(types(log)).toEqual(["create"]);
  });

  test("selector target fires only when the pointer crosses the matched edge", () => {
    const host = element(
      '<div class="hot"><span class="a">a</span><span class="b">b</span></div>',
    );
    const a = host.querySelector(".a") as Element;
    const b = host.querySelector(".b") as Element;
    const { effect, log } = recorder("burst");
    track(poofy(effect, { on: ["enter", "leave"], target: ".hot" }));
    pointer("pointerover", a, { relatedTarget: document.body });
    // Moving between children of the same match is not a crossing.
    pointer("pointerout", a, { relatedTarget: b });
    pointer("pointerover", b, { relatedTarget: a });
    pointer("pointerout", b, { relatedTarget: document.body });
    expect(log.map((c) => c.point.trigger)).toEqual(["enter", "leave"]);
  });
});

test("a stream effect on a point trigger gets one point, then ends", () => {
  const el = element();
  const { effect, log } = recorder("stream");
  track(poofy(effect, { on: "down", target: el }));
  pointer("pointerdown", el);
  expect(types(log)).toEqual(["create", "end"]);
});

test("click takes its pointer type from the press, since WebKit reports a tap's click as mouse", () => {
  const el = element();
  const { effect, log } = recorder("burst");
  track(poofy(effect, { on: "click", target: el, pointerTypes: ["mouse"] }));
  pointer("pointerdown", el, { pointerType: "touch" });
  el.dispatchEvent(
    new PointerEvent("click", {
      bubbles: true,
      clientX: 50,
      clientY: 50,
      detail: 1,
      pointerType: "mouse",
    }),
  );
  expect(log.length).toBe(0);
  pointer("pointerdown", el, { pointerType: "mouse" });
  el.dispatchEvent(
    new PointerEvent("click", {
      bubbles: true,
      clientX: 50,
      clientY: 50,
      detail: 1,
      pointerType: "mouse",
    }),
  );
  expect(log[0]?.point.pointerType).toBe("mouse");
});
