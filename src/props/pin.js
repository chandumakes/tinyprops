import {
  add,
  group,
  box,
  cyl,
  lathe,
  plate,
  paint,
  matte,
  ease,
  clamp,
  squash,
  wobble,
} from "../engine.js";

export const pin = {
  name: "pin",
  title: "Map pin",
  use: "Location",
  action: "Drops right on the spot.",
  yaw: -0.3,
  length: 2,
  hold: 0.9,
  make(root) {
    // A map with two folds. Odd panels go down, even ones go up.
    const map = group(root, 0, 0.1, 0.04),
      W = 0.7,
      a = 0.2,
      cols = ["#6fcf7f", "#7fd98d", "#6fcf7f"],
      road = matte("#fff6dc"),
      sea = matte("#5bb8f5");
    const panels = [0, 1, 2].map((i) => {
      const g = group(map, (i - 1) * W * Math.cos(a));
      g.rz = i % 2 ? a : -a;
      add(g, box(W + 0.012, 0.05, 1.42, 0.015), matte("#fffaf0"));
      add(g, box(W, 0.012, 1.32, 0.004), matte(cols[i]), 0, 0.026);
      return g;
    });
    const on = (i, w, d, m, x, z, h = 0.012) => add(panels[i], box(w, h, d, 0.004), m, x, 0.034, z);
    on(0, 0.16, 1.32, road, 0.08, 0);
    on(0, W, 0.13, road, 0, 0.3);
    on(1, W, 0.13, road, 0, 0.3);
    on(2, W, 0.13, road, 0, 0.3);
    on(2, 0.13, 1.32, road, -0.06, 0);
    const lake = add(panels[2], cyl(0.24, 0.24, 0.014, 0.004), sea, 0.18, 0.034, -0.34);
    lake.sx = 0.72;
    const pond = add(panels[0], cyl(0.17, 0.17, 0.014, 0.004), sea, -0.18, 0.034, -0.4);
    pond.sz = 1.3;
    for (const [i, x, z] of [
      [1, 0.22, 0.52],
      [1, -0.2, -0.5],
      [2, 0.2, 0.5],
    ])
      add(panels[i], box(0.17, 0.13, 0.15, 0.035), paint("#ffb347", 0.5), x, 0.09, z);
    // The marker: flat, with straight sides down to the point.
    const g = group(root, 0.06, 0.14, -0.02),
      R = 0.5,
      mid = 1.12,
      low = Math.asin(R / mid),
      out = [[0, 0, 0.05]];
    for (let i = 0; i <= 44; i++) {
      const q = -low + (i / 44) * (Math.PI + low * 2);
      out.push([Math.cos(q) * R, mid + Math.sin(q) * R]);
    }
    add(g, plate(out, 0.34, { bevel: 0.11 }), paint("#ff4b43", 0.3));
    for (const s of [-1, 1]) {
      const eye = add(g, cyl(0.215, 0.215, 0.05, 0.02), paint("#ffffff", 0.4), 0, mid, s * 0.165);
      eye.rx = Math.PI / 2;
    }
    const ring = add(
      root,
      lathe([
        [0.34, 0.15],
        [0.42, 0.15, 0.01],
        [0.42, 0.17, 0.01],
        [0.34, 0.17],
      ]),
      paint("#ff5a4f"),
      0.06,
      0.03,
      -0.02,
    );
    ring.noShadow = true;
    return (t) => {
      const up = ease(t, 0, 0.3),
        f = clamp((t - 0.4) / 0.26),
        y = t < 0.4 ? up * 0.95 : 0.95 * (1 - f * f),
        hop = t > 0.66 && t < 0.96 ? Math.sin(((t - 0.66) / 0.3) * Math.PI) * 0.18 : 0;
      g.y = 0.14 + y + hop;
      g.ry = up * Math.PI * 2;
      g.rz = wobble(t, 0.96, 15, 5) * 0.06;
      squash(
        g,
        up * (1 - f) * 0.06 - wobble(t, 0.66, 26, 8) * 0.16 - wobble(t, 0.96, 26, 8) * 0.08,
      );
      map.sy = 1 - Math.max(0, wobble(t, 0.66, 20, 8)) * 0.35;
      const k = clamp((t - 0.66) / 0.5);
      ring.show = k > 0 && k < 1;
      ring.sx = ring.sz = 0.4 + k * 1.1;
      ring.sy = Math.max(0.001, 1 - k);
    };
  },
  sound(s) {
    s.tone(380, 760, 0.24, 0.06, 0.02);
    s.tone(200, 85, 0.12, 0.24, 0.65, "triangle");
    s.tone(1250, 1220, 0.24, 0.07, 0.67);
    s.tone(220, 120, 0.07, 0.1, 0.96, "triangle");
  },
};
