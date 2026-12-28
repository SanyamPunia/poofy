import { usePoofy } from "@poofy/react";
import { CONTROLS } from "poofy";
import { charge } from "poofy/charge";
import { confetti } from "poofy/confetti";
import { pop } from "poofy/pop";
import { trail } from "poofy/trail";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";

function LikeButton() {
  const [likes, setLikes] = useState(0);
  const ref = usePoofy<typeof pop.defaults, HTMLButtonElement>(pop, {
    on: "click",
    // A new object each render. The hook reads it on each click, with no rebind.
    options: { text: `+${likes + 1}`, color: "#db2777" },
    skip: { selection: false },
  });
  return (
    <button type="button" id="like" ref={ref} onClick={() => setLikes((n) => n + 1)}>
      Like ({likes})
    </button>
  );
}

function Confetti() {
  const [count, setCount] = useState(8);
  const ref = usePoofy(confetti, {
    on: "down",
    options: { count },
    filter: (event) => !(event.target as Element).closest(CONTROLS),
  });
  return (
    <section className="pad" id="confetti" ref={ref}>
      Press for {count} pixels{" "}
      <input
        type="range"
        min={4}
        max={40}
        value={count}
        onChange={(e) => setCount(Number(e.target.value))}
        aria-label="Pixel count"
      />
    </section>
  );
}

function Toggle() {
  const [on, setOn] = useState(true);
  return (
    <section className="pad">
      <button type="button" id="toggle" onClick={() => setOn((v) => !v)}>
        {on ? "Unmount" : "Mount"} the hold tile
      </button>
      {on && <HoldTile />}
    </section>
  );
}

function HoldTile() {
  const ref = usePoofy(charge, { on: "hold" });
  return (
    <div className="tile" id="hold" ref={ref}>
      Hold here
    </div>
  );
}

function App() {
  usePoofy(trail, { on: "move", target: window, options: { opacity: 0.25 } });
  return (
    <main>
      <h1>poofy playground, React</h1>
      <p>The whole page has a faint trail from one window binding.</p>
      <LikeButton />
      <Confetti />
      <Toggle />
    </main>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
