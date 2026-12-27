import {
  add,
  group,
  box,
  cyl,
  tube,
  lathe,
  paint,
  steel,
  ink,
  glow,
  ease,
  spring,
  wobble,
} from "../engine.js";
import { beams } from "../parts.js";

export const plug = {
  name: "plug",
  title: "Plug",
  use: "Connected",
  action: "Two ends meet and spark.",
  yaw: -0.3,
  length: 2.4,
  hold: 0.7,
  make(root) {
    const half = (g, c, d) => {
      const a = group(root, 0, 0.78),
        p = paint(c);
      const shell = add(
        a,
        lathe([
          [0, 0],
          [0.38, 0, 0.06],
          [0.38, 0.42, 0.12],
          [0.2, 0.66, 0.1],
          [0.13, 0.72, 0.03],
          [0.13, 0.84, 0.03],
          [0, 0.84],
        ]),
        p,
        g * 0.02,
      );
      shell.rz = (-g * Math.PI) / 2;
      const band = add(a, cyl(0.395, 0.395, 0.1, 0.03), paint(d), g * 0.13);
      band.rz = Math.PI / 2;
      const cord = [];
      for (let i = 0; i <= 24; i++) {
        const k = i / 24;
        cord.push([g * (0.8 + k * 0.72), -0.72 * k * k * (3 - 2 * k), 0.1 * Math.sin(k * 3)]);
      }
      add(a, tube(cord, 0.062, 14), p);
      return a;
    };
    const l = half(-1, "#f0692a", "#c94f18"),
      r = half(1, "#3b6fd4", "#2a52a6");
    for (const y of [-0.15, 0.15]) {
      const pin = add(r, box(0.36, 0.07, 0.16, 0.03), steel, -0.16, y);
      add(l, box(0.02, 0.11, 0.2, 0.008), ink, -0.012, y);
      pin.noShadow = false;
    }
    const spark = beams(root, 0, 0.78, 0, 0.5, 0.24, glow("#ffc02e", 0.5), -0.17, 0.17, 5);
    root.sx = root.sy = root.sz = 0.84;
    return (t) => {
      const near = t < 0 ? 0 : ease(t, 0.08, 0.42) * (1 - ease(t, 1.75, 2.15)),
        back = 0.1 * ease(t, 0, 0.14) * (1 - ease(t, 0.16, 0.3)),
        bump = wobble(t, 0.42, 26, 7) * 0.05,
        d = 0.44 * (1 - near) + back;
      l.x = -d - bump;
      r.x = d + bump - 0.015;
      l.rz = r.rz = 0;
      spark(t < 0.42 ? 0 : spring(t, 0.42, 17, 8) * (1 - ease(t, 0.8, 1.02)));
    };
  },
  sound(s) {
    s.tone(260, 130, 0.07, 0.2, 0.4, "triangle");
    s.hiss(3800, 0.16, 0.08, 0.42, 6000);
    s.tone(660, 660, 0.1, 0.07, 0.5);
    s.tone(990, 990, 0.28, 0.08, 0.6);
    s.tone(200, 320, 0.07, 0.1, 1.82, "triangle");
  },
};
