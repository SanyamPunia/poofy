import { CONTROLS, poofy } from "poofy";
import { charge } from "poofy/charge";
import { confetti } from "poofy/confetti";
import { chain } from "poofy/followers/chain";
import { swarm } from "poofy/followers/swarm";
import { pop } from "poofy/pop";
import { ripple } from "poofy/ripple";
import { sparkle } from "poofy/sparkle";
import { trail } from "poofy/trail";
import { type Counts, probe } from "./probe";
import { referenceBurst } from "./reference";

const byId = (id: string) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} is missing`);
  return el;
};

const notControl = (event: Event) => !(event.target as Element).closest(CONTROLS);

poofy(confetti, {
  on: "down",
  target: byId("down"),
  pointerTypes: ["mouse"],
  limit: 48,
});
poofy(confetti, { on: "click", target: byId("click") });
poofy(confetti, {
  on: "click",
  target: byId("themed"),
  options: { colors: ["var(--fx-a)", "var(--fx-b)"], count: 12 },
  filter: notControl,
});
poofy(confetti, { on: "down", target: byId("library"), pointerTypes: ["mouse"] });
poofy(confetti, { on: "down", target: byId("in-dialog") });

const reference = byId("reference");
reference.addEventListener("pointerdown", (event) => {
  if (event.button === 0) referenceBurst(reference, event.clientX, event.clientY);
});

const dialog = byId("dialog") as HTMLDialogElement;
byId("dialog-open").addEventListener("click", () => dialog.showModal());
byId("dialog-close").addEventListener("click", () => dialog.close());

const POINT = [
  "click",
  "dblclick",
  "rightclick",
  "down",
  "up",
  "enter",
  "leave",
] as const;
const GESTURE = ["move", "drag", "hold", "wheel"] as const;
const grid = byId("triggers");

for (const name of [...POINT, ...GESTURE]) {
  const tile = document.createElement("section");
  tile.className = "tile";
  tile.id = `t-${name}`;
  tile.textContent = name;
  const out = document.createElement("output");
  tile.append(out);
  grid.append(tile);
  const counts: Counts = { create: 0, update: 0, end: 0 };
  const render = () => {
    out.textContent = `${counts.create} / ${counts.update} / ${counts.end}`;
  };
  render();
  if ((GESTURE as readonly string[]).includes(name)) {
    poofy(probe(counts, render), { on: name, target: tile });
  } else {
    poofy(
      {
        ...confetti,
        create(point, options, env) {
          counts.create++;
          render();
          return confetti.create(point, options, env);
        },
      },
      { on: name, target: tile },
    );
  }
}

poofy(ripple, { on: "down", target: byId("e-ripple-down") });
poofy(ripple, { on: "enter", target: byId("e-ripple-enter"), options: { radius: 40 } });
poofy(sparkle, { on: "click", target: byId("e-sparkle-click") });
poofy(sparkle, {
  on: "dblclick",
  target: byId("e-sparkle-dblclick"),
  options: { count: 10 },
});
poofy(pop, { on: "click", target: byId("e-pop-click") });
poofy(pop, {
  on: "rightclick",
  target: byId("e-pop-rightclick"),
  options: { text: "menu" },
});
poofy(trail, { on: "move", target: byId("e-trail-move") });
poofy(chain, { on: "follow", target: byId("e-chain-follow") });
poofy(swarm, { on: "follow", target: byId("e-swarm-follow") });
poofy(trail, { on: "follow", target: byId("e-trail-follow") });
poofy(trail, { on: "drag", target: byId("e-trail-drag"), options: { width: 5 } });
poofy(charge, { on: "hold", target: byId("e-charge-hold") });
poofy(charge, {
  on: "hold",
  target: byId("e-charge-big"),
  options: { radius: 28, count: 16 },
});
poofy(ripple, { on: "wheel", target: byId("e-ripple-wheel") });
poofy(confetti, { on: "up", target: byId("e-confetti-up") });
