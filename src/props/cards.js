import { add, group, plate, paint, clamp, ease, spring, wobble } from "../engine.js";
import { heart, slab } from "../parts.js";

const H = 0.86,
  LEAN = 0.36,
  W = Math.sin(LEAN) * H,
  T = Math.cos(LEAN) * H,
  UP = T + 0.045;
// Where each card stands [x, y, lean], then where it ends up [x, y, z, lean, turn], and when it starts to fall.
const CARDS = [
  [-W * 1.52, T / 2, -LEAN, [-0.78, 0.03, 0.12, -1.571, 0.3], 0.62],
  [-W * 0.52, T / 2, LEAN, [-0.2, 0.06, -0.2, 1.571, -0.35], 0.68],
  [W * 0.52, T / 2, -LEAN, [0.12, 0.09, 0.22, -1.571, -0.2], 0.66],
  [W * 1.52, T / 2, LEAN, [0.8, 0.03, -0.05, 1.571, 0.4], 0.6],
  [0, T + 0.02, 1.571, [0.05, 0.12, -0.05, 1.571 + 0.05, 0.75], 0.56],
  [-W * 0.52, UP + T / 2, -LEAN, [-0.52, 0.15, 0.1, -1.571 + 0.12, -0.5], 0.44],
  [W * 0.52, UP + T / 2, LEAN, [0.5, 0.14, 0.12, 1.571 - 0.1, 0.55], 0.48],
];
export const cards = {
  name: "cards",
  title: "House of cards",
  use: "Test failed",
  action: "Sways, falls flat, and gets built up again.",
  yaw: -0.72,
  length: 3.2,
  hold: 0.72,
  make(root) {
    const all = group(root),
      white = paint("#fffdf7", 0.5),
      red = paint("#ee4452", 0.42),
      blue = paint("#3f6df0", 0.42);
    const face = plate(slab(0.62, H, 0.08), 0.026, { bevel: 0.009 }),
      back = plate(slab(0.52, H - 0.1, 0.05), 0.012, { bevel: 0.004 }),
      pip = plate(
        heart(0.15).map(([x, y]) => [x, y]),
        0.012,
        { bevel: 0.004 },
      ),
      gem = plate(
        [
          [0, -0.2, 0.01],
          [0.14, 0, 0.01],
          [0, 0.2, 0.01],
          [-0.14, 0, 0.01],
        ],
        0.012,
        { bevel: 0.004 },
      );
    const list = CARDS.map(([x, y, lean, end, at], i) => {
      const c = group(all, x, y);
      const f = group(c);
      f.ry = Math.PI / 2;
      add(f, face, white);
      const ink = i % 2 ? blue : red,
        out = lean > 0 ? 1 : -1;
      add(f, back, ink, 0, 0, out * 0.013);
      add(f, gem, white, 0, 0, out * 0.018);
      for (const [a, b, s] of [
        [0, 0, 1],
        [-0.21, 0.32, 0.4],
        [0.21, -0.32, 0.4],
      ]) {
        const p = add(f, i % 3 ? pip : gem, ink, a, b, -out * 0.013);
        p.sx = p.sy = s;
      }
      c.rz = lean;
      return { c, x, y, lean, end, at };
    });
    return (t) => {
      const sway =
        t < 0 ? 0 : Math.sin(t * 19) * 0.05 * ease(t, 0.04, 0.4) * (1 - ease(t, 0.44, 0.6));
      list.forEach(({ c, x, y, lean, end, at }, i) => {
        const f = t < at ? 0 : clamp((t - at) / 0.34) ** 2,
          // Built up from the bottom, one card after the other.
          a = 1.72 + (i < 4 ? i * 0.09 : i === 4 ? 0.42 : 0.56 + (i - 5) * 0.09),
          up = t < a ? 0 : clamp(spring(t, a, 13, 9), 0, 1.06),
          done = t > a + 0.8 ? 1 : up,
          k = f * (1 - done),
          slap = wobble(t, at + 0.34, 30, 11) * (1 - done);
        c.x = x + (end[0] - x) * k + sway * y;
        c.y =
          y +
          (end[1] - y) * k +
          Math.abs(slap) * 0.05 +
          Math.sin(clamp(done) * Math.PI) * 0.16 * (t > a ? 1 : 0);
        c.z = end[2] * k;
        c.rz = lean + (end[3] - lean) * k - sway;
        c.ry = end[4] * k;
        c.rx = slap * 0.08;
      });
    };
  },
  sound(s) {
    for (const a of [0.16, 0.32]) s.hiss(2600, 0.05, 0.05, a, 1800, 0.01);
    for (const [i, a] of [0.78, 0.82, 0.9, 0.94, 0.96, 1, 1.02].entries()) {
      s.hiss(2200 - i * 160, 0.045, 0.19, a, 900);
      s.tone(420 - i * 25, 220, 0.03, 0.11, a, "triangle");
    }
    for (const a of [1.78, 1.87, 1.96, 2.05, 2.2, 2.34, 2.43]) {
      s.hiss(3000, 0.03, 0.1, a, 1700);
      s.tone(640, 700, 0.025, 0.07, a + 0.02, "triangle");
    }
  },
};
