import { DragGesture } from "@use-gesture/vanilla";
import { CONTROLS, type Config, type Effect, poofy, type Stop } from "poofy";
import { bubbles } from "poofy/bubbles";
import { burst } from "poofy/burst";
import { charge } from "poofy/charge";
import { comet } from "poofy/comet";
import { confetti } from "poofy/confetti";
import { echo } from "poofy/echo";
import { chain } from "poofy/followers/chain";
import { rope } from "poofy/followers/rope";
import { swarm } from "poofy/followers/swarm";
import { tail } from "poofy/followers/tail";
import { heartdust } from "poofy/heartdust";
import { hearts } from "poofy/hearts";
import { ink } from "poofy/ink";
import { poof } from "poofy/poof";
import { pop } from "poofy/pop";
import { prism } from "poofy/prism";
import { ripple } from "poofy/ripple";
import { sparkle } from "poofy/sparkle";
import { sprinkles } from "poofy/sprinkles";
import { stardust } from "poofy/stardust";
import { trail } from "poofy/trail";
import { wake } from "poofy/wake";
import { dot } from "../../../packages/poofy/test/fixtures/dot";

/**
 * Test harness for the Playwright suite in `e2e/`. It puts the library on
 * `window`, so a test can bind effects and read what happened. Playground only.
 */

interface Record {
  create: number;
  update: number;
  end: number;
  triggers: string[];
  pointerTypes: string[];
}

const EFFECTS: { [name: string]: Effect<object> } = {
  bubbles,
  chain,
  swarm,
  rope,
  tail,
  heartdust,
  sprinkles,
  echo,
  wake,
  prism,
  burst,
  comet,
  ink,
  stardust,
  charge,
  confetti,
  dot,
  hearts,
  poof,
  pop,
  ripple,
  sparkle,
  trail,
} as never;

const stops = new Map<number, Stop>();
const records = new Map<number, Record>();
let next = 1;

/** Wraps an effect so each create, update and end is counted. */
function counted(effect: Effect<object>, record: Record): Effect<object> {
  return {
    ...effect,
    create(point, options, env) {
      record.create++;
      record.triggers.push(point.trigger);
      record.pointerTypes.push(point.pointerType);
      const instance = effect.create(point, options, env);
      return {
        ...instance,
        step: (dt) => instance.step(dt),
        draw: (g) => instance.draw(g),
        bounds: () => instance.bounds(),
        update(p) {
          record.update++;
          instance.update?.(p);
        },
        end(p) {
          record.end++;
          instance.end?.(p);
        },
      };
    },
  };
}

type BindConfig = Omit<Config<object>, "target" | "filter"> & {
  target?: string;
  skipControls?: boolean;
};

const runtime = () =>
  (
    globalThis as unknown as {
      [k: symbol]: {
        bindings: number;
        total: number;
        nextId: number;
        entries: unknown[];
        stage: { canvas: HTMLCanvasElement | null; dpr: number };
      };
    }
  )[Symbol.for("poofy.runtime")];

const harness = {
  bind(name: string, config: BindConfig): number {
    const effect = EFFECTS[name];
    if (!effect) throw new Error(`no effect ${name}`);
    const id = next++;
    const record: Record = {
      create: 0,
      update: 0,
      end: 0,
      triggers: [],
      pointerTypes: [],
    };
    records.set(id, record);
    const { target, skipControls, ...rest } = config;
    const full: Config<object> = {
      ...rest,
      ...(target === undefined || target === "window" ? {} : { target }),
      ...(skipControls
        ? { filter: (e: Event) => !(e.target as Element).closest(CONTROLS) }
        : {}),
    };
    stops.set(id, poofy(counted(effect, record), full));
    return id;
  },
  record: (id: number) => records.get(id),
  stop(id: number, immediate = false) {
    stops.get(id)?.({ immediate });
    stops.delete(id);
  },
  state() {
    const rt = runtime();
    const c = rt?.stage.canvas ?? null;
    return {
      bindings: rt?.bindings ?? 0,
      nextId: rt?.nextId ?? 0,
      live: rt?.entries.length ?? 0,
      total: rt?.total ?? 0,
      dpr: rt?.stage.dpr ?? 0,
      canvas: c && {
        width: c.width,
        height: c.height,
        cssWidth: c.getBoundingClientRect().width,
        connected: c.isConnected,
        popoverOpen: c.matches(":popover-open"),
      },
    };
  },
  /** Painted pixels on the stage canvas in a CSS px square around x, y. */
  painted(x: number, y: number, r: number): number {
    const rt = runtime();
    const c = rt?.stage.canvas;
    const g = c?.getContext("2d");
    if (!c || !g || c.width === 0) return 0;
    const d = rt.stage.dpr;
    const data = g.getImageData((x - r) * d, (y - r) * d, 2 * r * d, 2 * r * d).data;
    let n = 0;
    for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 0) > 0) n++;
    return n;
  },
  pixel(x: number, y: number): number[] {
    const rt = runtime();
    const c = rt?.stage.canvas;
    const g = c?.getContext("2d");
    if (!c || !g || c.width === 0) return [0, 0, 0, 0];
    const d = rt.stage.dpr;
    return Array.from(g.getImageData(Math.round(x * d), Math.round(y * d), 1, 1).data);
  },
};

(window as unknown as { harness: typeof harness }).harness = harness;

// A real drag library on #drag. It uses pointer capture, like most do.
const drag = document.getElementById("drag");
if (drag) {
  new DragGesture(drag, ({ offset: [x, y] }) => {
    drag.style.transform = `translate(${x}px, ${y}px)`;
  });
}
