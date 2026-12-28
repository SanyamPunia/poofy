import { defineEffect } from "../../src/core/define";

/** A square that holds still for `life` ms. Test fixture only, not exported. */
export const dot = defineEffect({
  name: "dot",
  kind: "burst",
  defaults: { color: "#ff0000", size: 10, life: 100 },
  cost: 1,
  create(point, options, env) {
    let age = 0;
    const color = env.color(options.color);
    const half = options.size / 2;
    const box = {
      x: point.x - half,
      y: point.y - half,
      width: options.size,
      height: options.size,
    };
    return {
      step(dt) {
        age += dt;
        return age < options.life;
      },
      draw(g) {
        g.fillStyle = color;
        g.fillRect(box.x, box.y, box.width, box.height);
      },
      bounds: () => box,
    };
  },
});
