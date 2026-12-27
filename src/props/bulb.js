import {
  add,
  group,
  ball,
  lathe,
  glow,
  paint,
  steel,
  ink,
  ease,
  spring,
  wobble,
  squash,
} from "../engine.js";
import { beams } from "../parts.js";

export const bulb = {
  name: "bulb",
  title: "Light bulb",
  use: "New idea",
  action: "Flickers twice, then it clicks.",
  yaw: 0.3,
  length: 2.9,
  hold: 1.2,
  make(root, light) {
    const all = group(root),
      glass = paint("#ffd257", 0.22),
      side = [[0.26, 0.46]];
    for (let i = 1; i <= 8; i++) {
      const k = i / 8;
      side.push([0.26 + 0.18 * k ** 1.8, 0.46 + 0.36 * k]);
    }
    for (let i = 1; i <= 26; i++) {
      const a = -0.78 + (i / 26) * (Math.PI / 2 + 0.78);
      side.push([Math.cos(a) * 0.62, 1.257 + Math.sin(a) * 0.62]);
    }
    add(all, lathe(side), glass);
    const screw = [
      [0, 0],
      [0.15, 0, 0.03],
      [0.17, 0.07, 0.02],
    ];
    for (let i = 0; i < 4; i++)
      screw.push([0.25, 0.1 + i * 0.095, 0.02], [0.29, 0.14 + i * 0.095, 0.03]);
    screw.push([0.25, 0.49, 0.02], [0, 0.5]);
    add(all, lathe(screw), steel);
    add(
      all,
      lathe([
        [0, -0.002],
        [0.17, 0, 0.03],
        [0.17, 0.08],
        [0, 0.09],
      ]),
      ink,
    );
    const warm = glow("#ffc93c", 0.5),
      rays = beams(all, 0, 1.257, 0, 0.8, 0.3, warm, -0.33, 0.33, 7);
    all.sx = all.sy = all.sz = 0.92;
    return (t) => {
      const out = 1 - ease(t, 2.3, 2.55),
        on =
          (t < 0.1 ? 0 : t < 0.18 ? 0.8 : t < 0.3 ? 0.1 : t < 0.38 ? 0.9 : t < 0.52 ? 0.15 : 1) *
          out;
      glass.glow = [0.9 * on, 0.6 * on, 0.1 * on];
      rays(t < 0.5 ? 0 : spring(t, 0.5, 17, 7) * out);
      squash(all, wobble(t, 0.5, 22, 6) * 0.13);
      all.sx *= 0.92;
      all.sy *= 0.92;
      all.sz *= 0.92;
      light.at = [0, 0.9, 0.75];
      light.power = on * 0.5;
      light.c = [1, 0.78, 0.32];
    };
  },
  sound(s) {
    s.tone(1900, 900, 0.03, 0.05, 0.1, "square");
    s.tone(1900, 900, 0.03, 0.05, 0.3, "square");
    s.tone(880, 880, 0.14, 0.08, 0.5);
    s.tone(1318, 1318, 0.5, 0.1, 0.6);
  },
};
