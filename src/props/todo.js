import { add, group, box, plate, paint, ease, spring, wobble } from "../engine.js";
import { pen, slab, TICK } from "../parts.js";

export const todo = {
  name: "todo",
  title: "To-do list",
  use: "Task done",
  action: "Ticks off every line.",
  yaw: -0.3,
  length: 2.6,
  hold: 1.35,
  make(root) {
    const all = group(root, 0, 1),
      white = paint("#fffdf7", 0.5),
      line = paint("#cfd8e8", 0.5),
      tick = paint("#ffffff", 0.4);
    add(all, plate(slab(1.62, 1.9, 0.2), 0.16, { bevel: 0.05 }), white);
    const rows = [
        ["#2ec868", 0.56, 0.74],
        ["#2f8bff", 0, 0.6],
        ["#a56bff", -0.56, 0.68],
      ].map(([c, y, w]) => {
        const g = group(all, -0.47, y, 0.1),
          m = paint(c, 0.36),
          full = m.c,
          box1 = add(g, box(0.42, 0.42, 0.13, 0.09), m),
          mark = group(g, 0.03, 0, 0.085);
        mark.sx = mark.sy = 0.3;
        add(all, box(w, 0.13, 0.06, 0.028), line, -0.13 + w / 2, y, 0.08);
        return { g, m, full, pen: pen(mark, TICK, 0.17, tick) };
      }),
      pale = [0.62, 0.68, 0.8];
    return (t) => {
      const calm = 1 - ease(t, 1.9, 2.55);
      rows.forEach((r, i) => {
        const a = 0.42 + i * 0.28,
          k = t < 0 ? 1 : t < a ? 1 - ease(t, i * 0.04, 0.2 + i * 0.04) : ease(t, a, a + 0.16);
        r.pen(k);
        r.m.c = pale.map((v, j) => v + (r.full[j] - v) * k);
        const p = wobble(t, a + 0.03, 16, 6) * calm;
        r.g.sx = r.g.sy = 1 + p * 0.22;
        r.g.z = 0.1 + Math.max(0, p) * 0.08;
      });
      all.rz = wobble(t, 1, 12, 5) * 0.05 * calm;
      all.y = 1 + Math.max(0, wobble(t, 1.02, 11, 5)) * 0.1 * calm;
    };
  },
  sound(s) {
    s.hiss(1600, 0.12, 0.03, 0.03, 900, 0.03);
    [659, 784, 1047].forEach((n, i) => {
      s.hiss(2800, 0.06, 0.05, 0.43 + i * 0.28, 4200, 0.008);
      s.tone(n, n, i > 1 ? 0.4 : 0.1, 0.09, 0.5 + i * 0.28, "triangle");
    });
  },
};
