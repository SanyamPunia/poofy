import { expect, test, vi } from "vitest";
import { listen } from "../src/core/listeners";

test("handlers on one target and type share one native listener", () => {
  const target = new EventTarget();
  const add = vi.spyOn(target, "addEventListener");
  const remove = vi.spyOn(target, "removeEventListener");
  const a = vi.fn();
  const b = vi.fn();
  const offA = listen(target, "ping", a);
  const offB = listen(target, "ping", b);
  expect(add).toHaveBeenCalledTimes(1);

  target.dispatchEvent(new Event("ping"));
  expect(a).toHaveBeenCalledTimes(1);
  expect(b).toHaveBeenCalledTimes(1);

  offA();
  target.dispatchEvent(new Event("ping"));
  expect(a).toHaveBeenCalledTimes(1);
  expect(b).toHaveBeenCalledTimes(2);
  expect(remove).not.toHaveBeenCalled();

  offB();
  expect(remove).toHaveBeenCalledTimes(1);
});

test("the same function added twice is removed once", () => {
  const target = new EventTarget();
  const h = vi.fn();
  const off1 = listen(target, "ping", h);
  listen(target, "ping", h);
  off1();
  target.dispatchEvent(new Event("ping"));
  expect(h).toHaveBeenCalledTimes(1);
});

test("listeners are passive", () => {
  const target = new EventTarget();
  listen(target, "ping", (e) => e.preventDefault());
  const event = new Event("ping", { cancelable: true });
  target.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
});
