import { act, StrictMode, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test } from "vitest";
import { setClock } from "../../poofy/src/core/clock";
import { getRuntime } from "../../poofy/src/core/scheduler";
import { recorder } from "../../poofy/test/fixtures/recorder";
import { manualClock } from "../../poofy/test/helpers";
import { type UsePoofyConfig, usePoofy } from "../src";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLElement;
const clock = manualClock();

beforeEach(() => {
  setClock(clock);
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  // Let ended bursts finish, so the runtime is empty for the next test.
  for (let i = 0; i < 100 && getRuntime().entries.length > 0; i++) clock.advance(50);
  setClock();
  expect(getRuntime().bindings).toBe(0);
});

const down = (el: Element, init: PointerEventInit = {}) =>
  el.dispatchEvent(
    new PointerEvent("pointerdown", {
      bubbles: true,
      button: 0,
      pointerType: "mouse",
      ...init,
    }),
  );

const { effect, log } = recorder("burst");
const other = recorder("burst");

function Button({ config }: { config: UsePoofyConfig<object> }) {
  const ref = usePoofy<object, HTMLButtonElement>(effect, config);
  return (
    <button type="button" ref={ref}>
      hit
    </button>
  );
}

const button = () => host.querySelector("button") as HTMLButtonElement;

function Page() {
  usePoofy(effect, { on: "down", target: window });
  return <p>page</p>;
}

function Toggle() {
  const [show, setShow] = useState(false);
  const ref = usePoofy(effect, { on: "down" });
  return (
    <>
      <button type="button" onClick={() => setShow(true)}>
        show
      </button>
      {show && <span ref={ref}>target</span>}
    </>
  );
}

beforeEach(() => {
  log.length = 0;
  other.log.length = 0;
});

test("binds the ref element on mount and stops on unmount", () => {
  act(() => root.render(<Button config={{ on: "down" }} />));
  expect(getRuntime().bindings).toBe(1);
  down(button());
  expect(log.length).toBe(1);
  act(() => root.render(<div />));
  expect(getRuntime().bindings).toBe(0);
});

test("binds window when target is window, with no ref", () => {
  act(() => root.render(<Page />));
  down(document.body);
  expect(log.length).toBe(1);
});

test("a re-render with new inline options does not rebind, and the new values apply", () => {
  const seen: string[] = [];
  const config = (tag: string): UsePoofyConfig<object> => ({
    on: "down",
    filter: () => {
      seen.push(tag);
      return true;
    },
  });
  act(() => root.render(<Button config={config("first")} />));
  const id = getRuntime().nextId;
  act(() => root.render(<Button config={config("second")} />));
  expect(getRuntime().nextId).toBe(id);
  down(button());
  expect(seen).toEqual(["second"]);
});

test("skip changes apply without a rebind", () => {
  act(() => root.render(<Button config={{ on: "down" }} />));
  down(button(), { metaKey: true });
  expect(log.length).toBe(0);
  act(() => root.render(<Button config={{ on: "down", skip: { modifiers: false } }} />));
  down(button(), { metaKey: true });
  expect(log.length).toBe(1);
});

test("changing on rebinds", () => {
  act(() => root.render(<Button config={{ on: "down" }} />));
  const id = getRuntime().nextId;
  act(() => root.render(<Button config={{ on: ["down", "up"] }} />));
  expect(getRuntime().nextId).toBe(id + 1);
  expect(getRuntime().bindings).toBe(1);
});

test("the same triggers in a new array do not rebind", () => {
  act(() => root.render(<Button config={{ on: ["down", "up"] }} />));
  const id = getRuntime().nextId;
  act(() => root.render(<Button config={{ on: ["down", "up"] }} />));
  expect(getRuntime().nextId).toBe(id);
});

test("StrictMode leaves exactly one live binding", () => {
  act(() =>
    root.render(
      <StrictMode>
        <Button config={{ on: "down" }} />
      </StrictMode>,
    ),
  );
  expect(getRuntime().bindings).toBe(1);
  down(button());
  expect(log.length).toBe(1);
});

test("a conditionally rendered element binds when it appears", () => {
  act(() => root.render(<Toggle />));
  expect(getRuntime().bindings).toBe(0);
  act(() => button().click());
  expect(getRuntime().bindings).toBe(1);
  down(host.querySelector("span") as Element);
  expect(log.length).toBe(1);
});
