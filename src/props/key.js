import {
  add,
  group,
  box,
  cyl,
  lathe,
  paint,
  metal,
  matte,
  ease,
  wobble,
  squash,
} from "../engine.js";
import { arc } from "../parts.js";

export const key = {
  name: "key",
  title: "Key",
  use: "Access granted",
  action: "Slides in, turns, and the light goes green.",
  yaw: -0.35,
  length: 2.6,
  hold: 1,
  make(root) {
    const gold = metal("#ffb83c", 0.24, 0.6),
      navy = paint("#3a4a8c"),
      lamp = matte("#e6483f");
    add(root, cyl(0.56, 0.66, 0.5, 0.08), navy, 0, 0.25);
    add(
      root,
      lathe([
        [0.2, 0.48],
        [0.3, 0.48, 0.02],
        [0.3, 0.54, 0.02],
        [0.2, 0.54],
      ]),
      gold,
    );
    add(root, cyl(0.2, 0.2, 0.03, 0.01), matte("#1b2140"), 0, 0.5);
    const eye = add(root, cyl(0.09, 0.09, 0.06, 0.02), lamp, 0, 0.27, 0.6);
    eye.rx = Math.PI / 2 - 0.2;
    const k = group(root, 0, 0.28);
    add(k, cyl(0.1, 0.1, 0.95, 0.03), gold, 0, 0.5);
    add(k, box(0.3, 0.13, 0.1, 0.03), gold, 0.2, 0.42);
    add(k, box(0.2, 0.13, 0.1, 0.03), gold, 0.16, 0.64);
    add(k, cyl(0.17, 0.17, 0.08, 0.03), gold, 0, 0.92);
    const head = group(k, 0, 1.36);
    add(head, arc(0.33, 0.115), gold);
    return (t) => {
      const down = ease(t, 0.05, 0.32) * (1 - ease(t, 1.95, 2.3)),
        turn = ease(t, 0.45, 0.75) * (1 - ease(t, 1.6, 1.85));
      k.y = 0.28 - down * 0.42;
      k.ry = (-turn * Math.PI) / 2;
      squash(root, -wobble(t, 0.3, 26, 9) * 0.04);
      const on = t > 0.72 && t < 1.72;
      lamp.c = on ? [0.03, 0.62, 0.2] : [0.79, 0.065, 0.05];
      lamp.glow = on ? [0.01, 0.22, 0.06] : [0.12, 0.01, 0.005];
    };
  },
  sound(s) {
    s.hiss(3000, 0.15, 0.08, 0.1, 1800);
    s.tone(300, 170, 0.06, 0.16, 0.32, "triangle");
    s.tone(1500, 700, 0.03, 0.12, 0.72, "square");
    s.tone(880, 880, 0.12, 0.07, 0.78);
    s.tone(1318, 1318, 0.3, 0.07, 0.88);
    s.tone(900, 500, 0.03, 0.08, 1.72, "square");
    s.hiss(1800, 0.15, 0.06, 2, 3000);
  },
};
