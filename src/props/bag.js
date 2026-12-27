import {
  add,
  group,
  box,
  pit,
  hollow,
  tube,
  paint,
  ball,
  ease,
  clamp,
  squash,
  wobble,
} from "../engine.js";
import { puff, heart } from "../parts.js";

export const bag = {
  name: "bag",
  title: "Shopping bag",
  use: "Added to cart",
  action: "Two things drop in.",
  yaw: 0.4,
  length: 2.1,
  hold: 1.25,
  make(root) {
    const all = group(root),
      pink = paint("#f0648c"),
      deep = paint("#c93f69"),
      cream = paint("#fff3ea");
    add(all, box(1.36, 1.3, 0.74, 0.07), pink, 0, 0.65);
    add(all, box(1.4, 0.13, 0.78, 0.04), deep, 0, 1.24);
    add(all, pit(0.62, 0.31), hollow("#8e2246", 0.62, 0.31, 0.8), 0, 1.309);
    add(all, puff(heart(0.3), 0.12), cream, 0, 0.68, 0.37);
    const grips = [1, -1].map((g) => {
      const path = [];
      for (let i = 0; i <= 26; i++) {
        const a = (i / 26) * Math.PI;
        path.push([-Math.cos(a) * 0.32, Math.sin(a) ** 0.8 * 0.5, 0]);
      }
      const h = group(all, 0, 1.2, 0.37 * g);
      add(h, tube(path, 0.042, 14), cream);
      return h;
    });
    const items = [group(root), group(root)];
    add(items[0], box(0.42, 0.42, 0.42, 0.07), paint("#2aa6a0"));
    add(items[0], box(0.44, 0.1, 0.44, 0.03), paint("#ffc344"));
    add(items[1], ball(0.25), paint("#ffb12e"));
    return (t) => {
      items.forEach((o, i) => {
        const a = 0.08 + i * 0.5,
          f = clamp((t - a) / 0.42);
        o.show = t > a && f < 1;
        o.x = i ? 0.16 : -0.14;
        o.y = 3.05 - f * f * 2.1;
        o.rz = (1 - f) * (i ? -0.8 : 0.9);
        o.ry = f * 1.4;
        o.sx = o.sy = o.sz = Math.max(0.001, ease(f, 0, 0.2));
      });
      const hit = wobble(t, 0.44, 22, 7) + wobble(t, 0.94, 22, 7) * 1.15;
      squash(all, -hit * 0.1);
      grips.forEach((h, i) => (h.rx = (i ? -1 : 1) * (hit * 0.35 + 0.12)));
    };
  },
  sound(s) {
    s.tone(180, 95, 0.09, 0.2, 0.44, "triangle");
    s.hiss(2200, 0.1, 0.07, 0.44);
    s.tone(210, 110, 0.09, 0.2, 0.94, "triangle");
    s.hiss(2600, 0.1, 0.07, 0.94);
    s.tone(988, 988, 0.1, 0.07, 1.08);
    s.tone(1318, 1318, 0.28, 0.08, 1.17);
  },
};
