import {
  add,
  group,
  lathe,
  tube,
  ball,
  paint,
  matte,
  spring,
  ease,
  wobble,
  squash,
} from "../engine.js";
import { puff } from "../parts.js";

const shape = (w, h, point, n = 36) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [
      Math.sin(a) * w * (1 - Math.cos(a) * point) * Math.abs(Math.sin(a)) ** 0.35,
      Math.cos(a) * h,
    ];
  });
export const plant = {
  name: "plant",
  title: "Sunflower",
  use: "Growing",
  action: "Grows from a sprout, then opens up.",
  yaw: 0.3,
  length: 3.6,
  hold: 2.5,
  make(root) {
    const all = group(root),
      clay = paint("#e8743b", 0.5),
      green = paint("#3fae5f", 0.4),
      deep = paint("#2f8f4d", 0.4),
      gold = paint("#ffc526", 0.45),
      amber = paint("#f79a12", 0.45);
    add(
      all,
      lathe([
        [0, 0],
        [0.4, 0, 0.05],
        [0.52, 0.56, 0.02],
        [0.6, 0.56, 0.03],
        [0.61, 0.74, 0.03],
        [0.53, 0.74, 0.02],
        [0.5, 0.66],
        [0, 0.66],
      ]),
      clay,
    );
    add(
      all,
      lathe([
        [0, 0.69],
        [0.52, 0.67],
      ]),
      matte("#6e4630"),
    );
    const stem = group(all, 0, 0.66);
    add(
      stem,
      tube(
        [
          [0, 0, 0],
          [0.03, 0.35, 0],
          [-0.02, 0.75, 0],
          [0, 1.1, 0],
        ],
        0.05,
        12,
      ),
      deep,
    );
    const blade = puff(shape(0.27, 0.5, 0.22, 48), 0.1, 3);
    const leaves = [
      [0.55, 0.02, -1.02, 0.2, 0.84],
      [0.3, 0.02, 1.08, 0.15, 0.9],
    ].map(([y, x, rz, rx, k], i) => {
      const g = group(stem, x, y);
      g.ang = rz;
      g.rx = rx;
      g.k = k;
      add(g, blade, i ? green : deep, 0, 0.44);
      return g;
    });
    // Each petal hinges at the edge of the middle, so the flower can close up into a bud.
    const head = group(stem, 0, 1.12, 0.06),
      face = group(head, 0, 0, 0.08),
      petal = puff(shape(0.135, 0.25, 0.12), 0.07, 3),
      petals = [];
    add(head, ball(0.25, 0.5), green).rx = Math.PI / 2;
    [
      [13, amber, 0, 1.12, -0.12],
      [13, gold, 0.5, 1, 0.1],
    ].forEach(([n, m, off, long, lift], row) => {
      for (let i = 0; i < n; i++) {
        const g = group(face, 0, 0, row * 0.045 - 0.03),
          h = group(g, 0, 0.2);
        g.rz = ((i + off) / n) * Math.PI * 2;
        h.lift = lift;
        h.at = 1.55 + (i / n) * 0.2 + (1 - row) * 0.1;
        h.sy = long;
        add(h, petal, m, 0, 0.22);
        petals.push(h);
      }
    });
    add(face, ball(0.29, 0.42), paint("#7d4a22", 0.6), 0, 0, 0.02).rx = Math.PI / 2;
    add(face, ball(0.2, 0.38), paint("#69401f", 0.7), 0, 0, 0.085).rx = Math.PI / 2;
    const bud = add(head, ball(0.34, 1.25), green, 0, 0.18);
    head.ry = -0.22;
    root.sx = root.sy = root.sz = 0.87;
    return (t) => {
      const rest = t < 0,
        gone = ease(t, 0.1, 0.42),
        back = t < 0.6 ? 0 : spring(t, 0.6, 6.5, 4.4),
        size = rest ? 1 : 1 - gone * 0.87 + back * 0.87;
      stem.sx = stem.sz = 0.5 + size * 0.5;
      stem.sy = Math.max(0.05, size);
      stem.rz = rest ? 0 : wobble(t, 0.8, 6, 2.2) * 0.1;
      const fit = (g, k) => {
        g.sx = g.sz = Math.max(0.001, k) / stem.sx;
        g.sy = Math.max(0.001, k) / stem.sy;
      };
      leaves.forEach((g, i) => {
        const a = 1.2 - i * 0.22;
        fit(g, g.k * (rest ? 1 : 1 - ease(t, 0.05, 0.32) + spring(t, a, 12, 6)));
        g.rz = g.ang + (rest ? 0 : wobble(t, a, 11, 4) * 0.3);
      });
      // A small bud on the way up, a full flower once it opens.
      fit(
        head,
        rest
          ? 1
          : t < 0.6
            ? 1 - ease(t, 0.08, 0.42) * 0.86
            : 0.14 + 0.4 * ease(t, 0.65, 1.4) + 0.46 * spring(t, 1.55, 9, 5),
      );
      head.rx = rest ? -0.08 : -0.08 + wobble(t, 2.05, 8, 2.6) * 0.22;
      head.rz = rest ? 0 : wobble(t, 1.6, 7, 2.6) * 0.12;
      face.show = t < 0.4 || t > 1.5;
      const b = t < 0.3 ? 0 : ease(t, 0.3, 0.42) * (1 - ease(t, 1.5, 1.68));
      bud.show = b > 0;
      bud.sx = bud.sz = b;
      bud.sy = b * (1 + wobble(t, 1.4, 20, 6) * 0.1);
      petals.forEach((h) => {
        const open = rest ? 1 : t < 0.6 ? 1 - ease(t, 0, 0.24) : spring(t, h.at, 11, 6);
        h.rx = h.lift + (1 - open) * 1.35;
        h.sx = 0.7 + open * 0.3;
      });
      squash(all, -wobble(t, 0.6, 22, 8) * 0.05);
    };
  },
  sound(s) {
    s.tone(500, 200, 0.22, 0.06, 0.06, "sine", 0.02);
    s.tone(200, 420, 0.34, 0.07, 0.6, "sine", 0.04);
    [0.98, 1.2].forEach((a, i) => s.tone(520 + i * 130, 780 + i * 160, 0.08, 0.08, a));
    [523, 659, 784, 1047].forEach((f, i) =>
      s.tone(f, f * 1.01, 0.34, 0.055, 1.55 + i * 0.1, "sine", 0.02),
    );
    s.hiss(1800, 0.4, 0.018, 1.55, 3400, 0.15);
  },
};
