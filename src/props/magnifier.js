import {
  add,
  group,
  box,
  cyl,
  tube,
  lathe,
  glass,
  matte,
  paint,
  steel,
  clamp,
  ease,
  spring,
  wobble,
  squash,
} from "../engine.js";
import { arc, curve, puff, star } from "../parts.js";

const way = curve(
  [
    [0.47, 0.93],
    [0.52, 1.4],
    [0.1, 1.3],
    [-0.05, 0.9],
    [-0.42, 0.92],
    [-0.46, 1.4],
  ],
  10,
);
export const magnifier = {
  name: "magnifier",
  title: "Magnifying glass",
  use: "Search",
  action: "Goes over the board until it finds the star.",
  yaw: -0.3,
  length: 3.1,
  hold: 1.6,
  make(root) {
    const all = group(root, -0.17, 0.02);
    all.rx = -0.1;
    add(all, box(1.72, 1.72, 0.12, 0.055), matte("#5a66e0"), 0, 0.92, -0.03);
    add(all, box(1.5, 1.5, 0.04, 0.015), matte("#fdf9ee"), 0, 0.92, 0.035);
    const foot = add(all, box(0.9, 0.1, 0.5, 0.04), matte("#434db8"), 0, 0.05, -0.06);
    foot.rx = 0.1;
    const things = [],
      grey = matte("#98a6d6"),
      dot = cyl(0.105, 0.105, 0.06, 0.022),
      chip = box(0.2, 0.2, 0.06, 0.03);
    for (let i = 0; i < 9; i++) {
      const g = group(all, ((i % 3) - 1) * 0.47, 1.4 - Math.floor(i / 3) * 0.47, 0.08),
        prize = !i;
      if (prize) add(g, puff(star(0.17), 0.1), paint("#ffa01f", 0.5));
      else if (i % 2) add(g, dot, grey).rx = Math.PI / 2;
      else add(g, chip, grey);
      g.home = [g.x, g.y];
      things.push(g);
    }
    const lens = group(all, 0, 0, 0.4),
      ring = group(lens);
    add(ring, arc(0.47, 0.085), paint("#e9443d"));
    const pane = add(
      ring,
      lathe([
        [0, -0.035],
        [0.42, -0.012],
        [0.42, 0.012],
        [0, 0.035],
      ]),
      glass("#dceeff", 0.05),
    );
    pane.rx = Math.PI / 2;
    const shine = add(ring, arc(0.33, 0.03, 0.3, 0.41), paint("#ffffff"));
    shine.z = 0.05;
    shine.noShadow = true;
    const arm = group(lens);
    add(
      arm,
      tube(
        [
          [0.53, 0, 0],
          [0.68, 0, 0],
        ],
        0.062,
        16,
      ),
      steel,
    );
    add(
      arm,
      tube(
        [
          [0.72, 0, 0],
          [1.22, 0, 0],
        ],
        0.115,
        22,
      ),
      paint("#2c3563"),
    );
    all.sx = all.sy = all.sz = 0.97;
    return (t) => {
      const k = t < 0 ? 0 : ease(t, 0.12, 1.32) * (1 - ease(t, 2.3, 2.9)),
        q = k * (way.length - 1),
        i = Math.min(way.length - 2, Math.floor(q)),
        [x, y] = way[i].map((v, j) => v + (way[i + 1][j] - v) * (q - i)),
        dip = ease(t, 0, 0.12) * (1 - ease(t, 0.14, 0.3)),
        won = t < 0 ? 0 : spring(t, 1.36, 13, 5) * (1 - ease(t, 2.2, 2.45));
      lens.x = x + dip * 0.05;
      lens.y = y - dip * 0.06;
      lens.z = 0.4 + wobble(t, 1.34, 16, 5) * 0.07 + won * 0.06;
      arm.rz = -0.98 + k * 0.2 + Math.sin(k * Math.PI * 3) * 0.1;
      ring.sx = ring.sy = 1 + wobble(t, 1.36, 20, 6) * 0.07;
      // What's under the glass looks bigger and spreads out, the way a real lens shows it.
      things.forEach((g, n) => {
        const [hx, hy] = g.home,
          dx = hx - lens.x,
          dy = hy - lens.y,
          near = 1 - ease(Math.hypot(dx, dy), 0.1, 0.5),
          big = 1 + near * 0.95 + (n ? 0 : won * 0.45);
        g.x = hx + dx * near * 0.5;
        g.y = hy + dy * near * 0.5;
        g.z = 0.08 + near * 0.05;
        g.sx = g.sy = big;
        g.rz = n ? 0 : won * Math.PI * 0.4;
      });
      squash(all, -wobble(t, 1.36, 24, 8) * 0.025);
      all.sx *= 0.97;
      all.sy *= 0.97;
      all.sz *= 0.97;
    };
  },
  sound(s) {
    s.hiss(900, 0.5, 0.035, 0.16, 1700, 0.2);
    s.hiss(1500, 0.5, 0.035, 0.7, 900, 0.2);
    [0.34, 0.62, 0.9, 1.12].forEach((a, i) => s.tone(620 + i * 60, 600 + i * 60, 0.05, 0.035, a));
    s.tone(1047, 1047, 0.12, 0.08, 1.36);
    s.tone(1568, 1568, 0.5, 0.09, 1.45);
    s.tone(3136, 3130, 0.3, 0.02, 1.46);
    s.hiss(1300, 0.45, 0.03, 2.34, 800, 0.18);
  },
};
