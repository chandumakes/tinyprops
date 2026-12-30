import {
  add,
  group,
  ball,
  crumple,
  cyl,
  lathe,
  plate,
  paint,
  glass,
  clamp,
  ease,
  squash,
  toss,
  wobble,
} from "../engine.js";
import { curve, slab } from "../parts.js";

const glassy = (pts) => curve(pts, 6);
export const jar = {
  name: "jar",
  title: "Cookie jar",
  use: "Out of stock",
  action: "Lifts its lid, tips over and only crumbs fall out.",
  yaw: -0.3,
  length: 3.4,
  hold: 1.36,
  make(root) {
    const all = group(root, 0, 0),
      clear = glass("#cfeaff", 0.26),
      red = paint("#f2505a", 0.34),
      cream = paint("#fff3dc", 0.45),
      brown = paint("#a9683a", 0.7),
      tan = paint("#e0a458", 0.75),
      choc = paint("#5e3423", 0.5);
    const at = group(all),
      pot = group(at, 0, 0.72);
    const low = group(pot, 0, -0.72);
    add(
      low,
      lathe([
        [0, 0.02],
        ...glassy([
          [0.42, 0.02],
          [0.55, 0.08],
          [0.63, 0.28],
          [0.64, 0.62],
          [0.55, 0.92],
          [0.44, 1.08],
          [0.42, 1.2],
        ]),
        ...glassy([
          [0.385, 1.2],
          [0.405, 1.07],
          [0.515, 0.9],
          [0.6, 0.61],
          [0.59, 0.29],
          [0.52, 0.12],
          [0.42, 0.065],
        ]),
        [0, 0.065],
      ]),
      clear,
    );
    add(
      low,
      lathe([
        [0.4, 0],
        [0.47, 0, 0.02],
        [0.47, 0.07, 0.02],
        [0.4, 0.07, 0.02],
        [0.4, 0],
      ]),
      red,
      0,
      1.14,
    );
    // The label: a cookie with a bite out of it.
    const tag = group(low, 0, 0.47, 0.625);
    tag.rx = -0.02;
    add(tag, plate(slab(0.5, 0.36, 0.09), 0.04, { bevel: 0.015 }), cream);
    const pic = add(tag, cyl(0.11, 0.11, 0.03, 0.01), tan, 0, 0, 0.022);
    pic.rx = Math.PI / 2;
    for (const [x, y] of [
      [-0.045, 0.03],
      [0.035, -0.04],
      [-0.02, -0.055],
      [0.03, 0.045],
    ])
      add(tag, ball(0.017, 0.7), choc, x, y, 0.038);
    const lid = group(at, 0, 1.24);
    add(
      lid,
      lathe([
        [0, -0.03],
        [0.5, -0.03, 0.03],
        [0.52, 0.05, 0.03],
        [0.4, 0.16, 0.08],
        [0.1, 0.21, 0.03],
        [0, 0.21],
      ]),
      red,
    );
    add(lid, ball(0.1, 0.9), cream, 0, 0.27);
    // All that's left.
    const bits = Array.from({ length: 11 }, (_, i) => {
      const o = group(at),
        r = 0.028 + ((i * 7) % 5) * 0.009;
      add(o, crumple(r, i + 1), i % 4 === 1 ? choc : i % 3 ? tan : brown);
      const a = i * 2.4,
        d = 0.08 + ((i * 3) % 7) * 0.045;
      return { o, r, x: Math.cos(a) * d, z: Math.sin(a) * d, i };
    });
    return (t) => {
      const open = ease(t, 0.14, 0.42) * (1 - ease(t, 2.72, 3)),
        lean = ease(t, 0.46, 0.8) * (1 - ease(t, 2.1, 2.5)),
        shake =
          t < 0 ? 0 : Math.sin((t - 0.9) * 40) * ease(t, 0.9, 0.95) * (1 - ease(t, 1.16, 1.26)),
        A = 1.98;
      // Tips over in the air, as if someone holds it upside down.
      at.x = -lean * 0.12;
      pot.rz = -lean * A - shake * 0.08;
      pot.y = 0.72 + lean * 0.62 + shake * 0.045 - Math.abs(wobble(t, 2.5, 22, 8)) * 0.04;
      pot.x = -lean * 0.2;
      lid.x = open * -0.62 - lean * 0.12;
      lid.y = 1.24 + open * 0.22 + lean * 0.05;
      lid.rz = open * 0.42;
      if (t > 2.9) lid.y += wobble(t, 3, 30, 12) * 0.02;
      squash(lid, -Math.max(0, wobble(t, 3, 28, 11)) * 0.08);
      bits.forEach(({ o, r, x, z, i }) => {
        // In the jar they lie on the bottom. Then they slide out of the neck and land in front.
        const from = 0.88 + i * 0.035,
          fall = clamp((t - from) / 0.3),
          tuck = ease(t, 2.42, 2.62);
        const c = Math.cos(pot.rz),
          s = Math.sin(pot.rz),
          slide = ease(t, 0.62, 0.88) * (1 - ease(t, 2.4, 2.62)),
          lx = x * (1 - slide * 0.35),
          ly = -0.65 + r * 0.8 + slide * 1.02;
        const px = pot.x + lx * c - ly * s,
          py = pot.y + lx * s + ly * c;
        const ex = 0.42 + (((i * 5) % 11) / 11 - 0.5) * 0.7,
          ez = 0.1 + (((i * 3) % 11) / 11 - 0.5) * 0.7;
        if (fall <= 0 || tuck >= 1) {
          o.x = px;
          o.y = py;
          o.z = z;
        } else {
          const hop = Math.abs(wobble(t, from + 0.3, 18, 9)) * 0.1;
          o.x = px + (ex - px) * fall;
          o.y = py + (r * 0.8 - py) * fall * fall + hop;
          o.z = z + (ez - z) * fall;
          // Back in, one hop each.
          const b = tuck;
          o.x += (px - o.x) * b;
          o.y += (py - o.y) * b + toss(b, 0, 1) * 0.5;
          o.z += (z - o.z) * b;
        }
        o.rz = fall > 0 && tuck < 1 ? fall * (3 + i) * (1 - tuck) : 0;
      });
    };
  },
  sound(s) {
    s.tone(1650, 1600, 0.12, 0.05, 0.16, "sine", 0.004);
    s.tone(480, 420, 0.04, 0.08, 0.16, "triangle");
    for (const a of [0.94, 1.02, 1.1, 1.18]) s.hiss(2400, 0.035, 0.06, a, 1500);
    for (let i = 0; i < 9; i++)
      s.tone(900 + ((i * 7) % 5) * 130, 700, 0.022, 0.05, 1.2 + i * 0.04, "triangle");
    s.tone(360, 250, 0.3, 0.05, 1.62, "sine", 0.04);
    s.tone(190, 120, 0.07, 0.14, 2.5, "triangle");
    s.tone(1500, 1460, 0.14, 0.07, 2.99, "sine", 0.003);
    s.tone(420, 330, 0.05, 0.12, 2.99, "triangle");
  },
};
