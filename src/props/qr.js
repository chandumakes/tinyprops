import { add, group, box, plate, tube, cyl, paint, glow, ease, spring, wobble } from "../engine.js";
import { figure, slab, stroke } from "../parts.js";

const D = 0.172,
  at = (i) => (i - 4) * D;
export const qr = {
  name: "qr",
  title: "QR code",
  use: "Scan to pay",
  action: "Scans, then the coin flips to paid.",
  yaw: -0.3,
  length: 3,
  hold: 1.75,
  make(root) {
    const all = group(root, 0, 1.03),
      white = paint("#fffdf7", 0.45),
      navy = paint("#454b8a", 0.42),
      blue = paint("#2f7bff", 0.38),
      gold = paint("#ffbe2e", 0.35),
      green = paint("#2fc46b", 0.38);
    add(all, plate(slab(1.68, 1.68, 0.24), 0.22, { bevel: 0.07 }), white);
    const bits = [],
      put = (x, y, make) => {
        const g = group(all, at(x), at(y), 0.12);
        make(g);
        bits.push([g, y]);
      };
    for (const [x, y] of [
      [1, 7],
      [7, 7],
      [1, 1],
    ])
      put(x, y, (g) => {
        add(g, plate(slab(D * 2.9, D * 2.9, 0.1), 0.1, { wall: 0.1, bevel: 0.025 }), navy);
        add(g, box(D, D, 0.1, 0.04), blue);
      });
    for (const [x, y, w, h] of [
      [3, 8, 1, 1],
      [5, 7, 1, 2],
      [3, 6, 2, 1],
      [0, 5, 2, 1],
      [0, 3, 1, 1],
      [7, 5, 2, 1],
      [8, 3, 1, 1],
      [6, 3, 1, 1],
      [3, 1, 1, 2],
      [4, 0, 2, 1],
      [5, 2, 2, 1],
      [8, 1, 1, 2],
      [7, 0, 1, 1],
    ])
      put(x, y, (g) =>
        add(
          g,
          box(D * w * 0.92, D * h * 0.92, 0.1, 0.04),
          navy,
          ((w - 1) * D) / 2,
          ((h - 1) * D) / 2,
        ),
      );
    // The corners a camera draws around something it's about to scan.
    const frame = group(all, 0, 0, 0.1);
    for (const [a, b] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ])
      add(
        frame,
        tube(
          Array.from({ length: 25 }, (_, i) => {
            const k = (i / 24) * 3 - 1.5,
              w = (Math.max(0, Math.min(1, k + 0.5)) * Math.PI) / 2,
              c = Math.max(0, -k - 0.5) * 0.24,
              d = Math.max(0, k - 0.5) * 0.24;
            return [a * (0.8 + 0.2 * Math.cos(w) - 0 * c), b * (0.8 + 0.2 * Math.sin(w)), 0].map(
              (v, j) => (j === 1 ? v - b * c : j === 0 ? v - a * d : v),
            );
          }),
          0.05,
          14,
        ),
        blue,
      );
    const light = add(all, box(1.9, 0.055, 0.05, 0.025), glow("#4d9bff", 1.15), 0, 0, 0.27);
    light.noShadow = true;
    const coin = group(all, 0, 0, 0.2),
      side = (mat, z) => {
        const o = add(coin, cyl(0.29, 0.29, 0.07, 0.03), mat, 0, 0, z);
        o.rx = Math.PI / 2;
      };
    side(gold, 0.034);
    side(green, -0.034);
    figure(coin, "$", 0.1, white, 0, 0, 0.08, 0.36).sz = 0.16;
    const back = group(coin, 0, 0, -0.08);
    back.ry = Math.PI;
    const tick = add(
      back,
      tube(
        stroke([
          [-0.12, 0.0],
          [-0.035, -0.085],
          [0.13, 0.095],
        ]),
        0.036,
        14,
      ),
      white,
    );
    tick.sz = 0.7;
    return (t) => {
      const calm = 1 - ease(t, 2.6, 2.95),
        y = 0.8 - 1.6 * ease(t, 0.22, 1.02),
        on = ease(t, 0.16, 0.26) * (1 - ease(t, 0.98, 1.08));
      light.show = on > 0.02;
      light.sx = Math.max(0.02, on);
      light.y = y;
      for (const [g, row] of bits) {
        const d = (at(row) - y) / 0.2,
          k = on * Math.exp(-d * d);
        g.sx = g.sy = 1 + k * 0.1;
        g.z = 0.12 + k * 0.05;
      }
      const grip = ease(t, 0.02, 0.24) - ease(t, 1.05, 1.15),
        out = wobble(t, 1.08, 13, 6) * calm;
      frame.sx = frame.sy = 1 - grip * 0.045 + out * 0.05;
      const go = ease(t, 1.08, 1.46),
        home = ease(t, 2.25, 2.62),
        up = Math.sin(go * Math.PI) + Math.sin(home * Math.PI),
        pop = wobble(t, 1.42, 13, 6) * calm;
      coin.ry = (go + home) * Math.PI;
      coin.z = 0.2 + up * 0.3;
      coin.sx = coin.sy = 1 + up * 0.12 + (go - home) * 0.14 + pop * 0.1;
      all.y = 1.03 + Math.max(0, pop) * 0.05;
    };
  },
  sound(s) {
    s.tone(520, 880, 0.7, 0.035, 0.24, "sine", 0.1);
    s.tone(1175, 1175, 0.1, 0.075, 1.12, "triangle");
    s.tone(1568, 1568, 0.32, 0.075, 1.3, "triangle");
    s.hiss(900, 0.25, 0.02, 2.28, 1500, 0.1);
  },
};
