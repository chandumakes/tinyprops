import {
  add,
  group,
  box,
  cyl,
  lathe,
  tube,
  metal,
  paint,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { puff, star } from "../parts.js";

export const trophy = {
  name: "trophy",
  title: "Trophy",
  use: "Achievement",
  action: "Jumps, spins once and lands.",
  yaw: 0.2,
  length: 1.9,
  hold: 0.5,
  make(root) {
    const all = group(root),
      gold = metal("#ffb83c", 0.24, 0.6),
      dark = paint("#7b4fc4");
    add(all, box(0.98, 0.3, 0.7, 0.08), dark, 0, 0.15);
    add(all, box(0.42, 0.13, 0.04, 0.02), gold, 0, 0.15, 0.35);
    add(
      all,
      lathe([
        [0, 0.28],
        [0.36, 0.28, 0.03],
        [0.34, 0.36, 0.05],
        [0.12, 0.46, 0.1],
        [0.1, 0.68, 0.08],
        [0.3, 0.8, 0.2],
        [0.6, 1.2, 0.3],
        [0.66, 1.84, 0.02],
        [0.7, 1.86, 0.02],
        [0.7, 1.92, 0.02],
        [0.6, 1.92, 0.02],
        [0.54, 1.3, 0.3],
        [0, 1],
      ]),
      gold,
    );
    for (const g of [1, -1]) {
      const h = [];
      for (let i = 0; i <= 22; i++) {
        const a = (i / 22 - 0.5) * 3.5;
        h.push([g * (0.62 + Math.cos(a) * 0.32), 1.42 + Math.sin(a) * 0.3, 0]);
      }
      add(all, tube(h, 0.065, 16), gold);
    }
    add(all, puff(star(0.29), 0.16), paint("#fff6dc"), 0, 1.42, 0.63);
    return (t) => {
      const f = Math.min(1, Math.max(0, (t - 0.18) / 0.68)),
        air = 4 * f * (1 - f);
      all.y = air * 0.62;
      all.ry = ease(t, 0.16, 0.92) * Math.PI * 2;
      squash(
        all,
        t < 0.18
          ? -0.13 * ease(t, 0, 0.13) * (t < 0 ? 0 : 1)
          : t < 0.3
            ? -0.13 + ease(t, 0.18, 0.3) * 0.19
            : 0.06 * (1 - ease(t, 0.3, 0.8)) - wobble(t, 0.86, 24, 7) * 0.13,
      );
    };
  },
  sound(s) {
    s.tone(300, 640, 0.16, 0.08, 0.18);
    s.tone(150, 75, 0.12, 0.2, 0.86, "triangle");
    [784, 988, 1175, 1568].forEach((n, i) =>
      s.tone(n, n, i > 2 ? 0.6 : 0.14, 0.08, 0.3 + i * 0.14),
    );
  },
};
