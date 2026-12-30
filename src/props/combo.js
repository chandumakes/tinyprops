import {
  add,
  group,
  box,
  cyl,
  tube,
  paint,
  steel,
  chrome,
  ease,
  spring,
  squash,
  wobble,
} from "../engine.js";
import { figure, socket } from "../parts.js";

const DIGITS = [0, 1, 2, 3, 4, 9],
  OPEN = 1.02;
export const combo = {
  name: "combo",
  title: "Combination lock",
  use: "Weak password",
  action: "Set to 1234. It pops open at the first try.",
  yaw: -0.36,
  length: 2.9,
  hold: 1.3,
  make(root) {
    const all = group(root),
      body = group(all, 0, 0.55),
      blue = paint("#4a7dff", 0.34),
      navy = paint("#333a66", 0.5),
      cream = paint("#fff6e4", 0.42),
      ink = paint("#35324d", 0.45),
      red = paint("#ff4b57", 0.3),
      off = paint("#a9c3ff", 0.45);
    root.sx = root.sy = root.sz = 0.94;
    add(body, box(1.66, 1.1, 0.62, 0.24, 10), blue);
    // Four number wheels in a dark window.
    add(body, box(1.36, 0.52, 0.06, 0.028), navy, 0, 0.1, 0.3);
    const wheels = [1, 2, 3, 4].map((n, i) => {
      const g = group(body, (i - 1.5) * 0.325, 0.1, 0.1),
        drum = add(g, cyl(0.29, 0.29, 0.285, 0.035), cream);
      drum.rz = Math.PI / 2;
      const sides = [0, 1, 2, 3, 4, 5].map((k) => {
        const side = group(g);
        side.rx = (k / 6) * Math.PI * 2;
        figure(side, DIGITS[(n + k) % 6], 0.075, ink, 0, 0, 0.288, 0.34);
        return side;
      });
      return { g, sides };
    });
    // How strong it is: one out of four.
    for (let i = 0; i < 4; i++)
      add(body, box(0.27, 0.09, 0.05, 0.024), i ? off : red, (i - 1.5) * 0.325, -0.33, 0.31);
    for (const x of [-0.46, 0.46]) socket(body, x, 0.545, 0, 0.14, chrome, 0.5);
    const bend = [
      [0, -0.45, 0],
      [0, -0.1, 0],
      [0, 0.22, 0],
    ];
    for (let i = 0; i <= 28; i++) {
      const a = Math.PI * (1 - i / 28);
      bend.push([0.46 + Math.cos(a) * 0.46, 0.24 + Math.sin(a) * 0.46, 0]);
    }
    bend.push([0.92, 0.06, 0], [0.92, -0.05, 0]);
    const loop = group(all, -0.46);
    add(loop, tube(bend, 0.115, 28), steel);
    return (t) => {
      // Each wheel goes round once and stops, left to right.
      wheels.forEach(({ g, sides }, i) => {
        const stop = 0.44 + i * 0.15;
        g.rx =
          t < 0 ? 0 : ease(t, 0.06 + i * 0.05, stop) * Math.PI * 2 + wobble(t, stop, 34, 12) * 0.12;
        // Only the number that faces you shows, not slivers of the ones beside it.
        sides.forEach((o) => (o.show = Math.cos(g.rx + o.rx) > 0.6));
      });
      const shut = ease(t, 2.2, 2.38),
        up = spring(t, OPEN, 17, 4.5) * (1 - shut),
        calm = 1 - ease(t, 2, 2.2);
      loop.y = 1.1 + 0.36 * up;
      loop.ry = -(ease(t, OPEN + 0.08, OPEN + 0.5) + wobble(t, OPEN + 0.42, 9, 3) * 0.22 * calm);
      loop.ry *= 1 - ease(t, 1.95, 2.22);
      const jump = t > OPEN && t < OPEN + 0.34 ? Math.sin(((t - OPEN) / 0.34) * Math.PI) : 0;
      all.y = jump * 0.12;
      all.rz = wobble(t, OPEN, 20, 6) * 0.05 * calm;
      squash(all, wobble(t, OPEN + 0.34, 24, 8) * -0.06 * calm - wobble(t, 2.38, 28, 10) * 0.06);
    };
  },
  sound(s) {
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 3; k++)
        s.hiss(2600, 0.016, 0.035, 0.12 + i * 0.05 + k * 0.08 + i * k * 0.02, 1800);
      s.tone(900 + i * 130, 620 + i * 100, 0.035, 0.11, 0.44 + i * 0.15, "triangle");
      s.hiss(3200, 0.02, 0.07, 0.44 + i * 0.15, 1600);
    }
    s.tone(1100, 320, 0.05, 0.11, OPEN, "square");
    s.tone(330, 760, 0.22, 0.07, OPEN + 0.02, "sine", 0.01);
    s.tone(170, 100, 0.07, 0.12, OPEN + 0.34, "triangle");
    s.tone(560, 140, 0.06, 0.12, 2.36, "square");
    s.tone(170, 90, 0.08, 0.13, 2.37, "triangle");
  },
};
