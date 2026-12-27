import {
  add,
  group,
  lathe,
  ball,
  plate,
  paint,
  matte,
  clamp,
  squash,
  spring,
  wobble,
  ease,
} from "../engine.js";
import { melt } from "../parts.js";

export const burger = {
  name: "burger",
  title: "Burger",
  use: "Order ready",
  action: "Stacks itself up, bun last.",
  yaw: 0.3,
  length: 2.2,
  hold: 0.42,
  make(root) {
    const all = group(root),
      bun = paint("#ffab3d", 0.42),
      meat = paint("#c4583a", 0.55),
      cheese = paint("#ffd52e", 0.35),
      green = paint("#5fcf4a", 0.45),
      red = paint("#ff4f4a", 0.3),
      seed = paint("#fff3d6", 0.5),
      layers = [],
      layer = (y) => {
        const g = group(all, 0, y);
        layers.push([g, y]);
        return g;
      };
    const dome = Array.from({ length: 17 }, (_, i) => {
      const a = ((i / 16) * Math.PI) / 2;
      return [Math.cos(a) * 0.94, 0.12 + Math.sin(a) * 0.56];
    });
    add(
      layer(0),
      lathe([
        [0, 0],
        [0.86, 0, 0.14],
        [0.95, 0.3, 0.1],
        [0, 0.32],
      ]),
      bun,
    );
    add(
      layer(0.3),
      lathe([
        [0, 0],
        [0.96, 0, 0.1],
        [0.96, 0.24, 0.1],
        [0, 0.24],
      ]),
      meat,
    );
    const slice = add(
      layer(0.52),
      plate(
        [
          [-0.78, -0.78, 0.1],
          [0.78, -0.78, 0.1],
          [0.78, 0.78, 0.1],
          [-0.78, 0.78, 0.1],
        ],
        0.07,
        { bevel: 0.025 },
      ),
      cheese,
      0,
      0.035,
    );
    slice.rx = Math.PI / 2;
    slice.rz = 0.5;
    add(
      layer(0.58),
      lathe([
        [0, 0],
        [0.86, 0, 0.06],
        [0.86, 0.13, 0.06],
        [0, 0.13],
      ]),
      red,
    );
    const wavy = layer(0.7);
    add(
      wavy,
      lathe([
        [0, 0],
        [0.9, 0, 0.05],
        [0.9, 0.09, 0.05],
        [0, 0.09],
      ]),
      green,
    );
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      add(
        wavy,
        ball(0.15, 0.5),
        green,
        Math.cos(a) * 0.88,
        0.04 + (i % 2) * 0.035,
        Math.sin(a) * 0.88,
      );
    }
    const top = layer(0.76);
    add(top, lathe([[0, 0.02], [0.86, 0.02, 0.05], ...dome]), bun);
    for (const [a, u] of [
      [0.25, 0.75],
      [0.16, 0.6],
      [0.34, 0.62],
      [0.07, 0.75],
      [0.43, 0.78],
      [0.25, 1.12],
      [0.6, 0.8],
      [0.8, 0.75],
      [0.21, 0.36],
      [0.32, 0.34],
    ]) {
      const w = a * Math.PI * 2,
        s = add(
          top,
          ball(0.05, 0.6),
          seed,
          Math.cos(w) * Math.cos(u) * 0.95,
          0.125 + Math.sin(u) * 0.57,
          Math.sin(w) * Math.cos(u) * 0.95,
        );
      s.rx = 0.7 * Math.sin(w);
      s.rz = -0.7 * Math.cos(w);
    }
    return (t) => {
      let hit = 0;
      layers.forEach(([g, y], i) => {
        if (!i) return;
        const up = ease(t, 0, 0.34),
          at = 0.5 + i * 0.13,
          f = clamp((t - at) / 0.16),
          k = up * (1 - f * f);
        g.y = y + k * (i * 0.19);
        g.rz = k * (i % 2 ? 0.05 : -0.05);
        hit += wobble(t, at + 0.16, 24, 9) * (i === 5 ? 0.9 : 0.3);
      });
      squash(all, -hit * 0.09);
    };
  },
  sound(s) {
    s.tone(300, 520, 0.2, 0.06, 0.04, "sine", 0.04);
    [240, 280, 320, 370].forEach((n, i) =>
      s.tone(n, n * 0.7, 0.06, 0.13, 0.79 + i * 0.13, "triangle"),
    );
    s.tone(170, 80, 0.13, 0.2, 1.31, "triangle");
    s.tone(1760, 1760, 0.5, 0.07, 1.45);
  },
};
