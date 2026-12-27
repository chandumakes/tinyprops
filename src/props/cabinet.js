import { add, group, box, plate, paint, ease, clamp, wobble } from "../engine.js";

export const cabinet = {
  name: "cabinet",
  title: "Filing cabinet",
  use: "Archived",
  action: "The drawer slides shut, then opens.",
  yaw: -0.5,
  length: 2.7,
  hold: 0.8,
  make(root) {
    const all = group(root, 0, 0, -0.2),
      mint = paint("#35c4a8", 0.4),
      front = paint("#5fdcc2", 0.4),
      white = paint("#fffaf0", 0.4),
      inside = paint("#1f8f7c", 0.6);
    add(all, box(1.24, 1.66, 0.96, 0.12), mint, 0, 0.84);
    const drawer = (y) => {
      const d = group(all, 0, y, 0.48);
      add(d, box(1.1, 0.7, 0.1, 0.045), front, 0, 0, 0.03);
      add(d, box(0.36, 0.1, 0.1, 0.045), white, 0, 0.02, 0.12);
      return d;
    };
    drawer(0.44);
    const d = drawer(1.22);
    for (const g of [-1, 1]) add(d, box(0.06, 0.46, 0.84, 0.02), front, g * 0.48, -0.06, -0.4);
    add(d, box(0.96, 0.05, 0.84, 0.02), inside, 0, -0.28, -0.4);
    const files = [
      ["#ffc62f", -0.12, -0.18],
      ["#ff7d9f", -0.32, 0.08],
      ["#6aa8ff", -0.52, -0.05],
    ].map(([c, z, x], i) => {
      const g = group(d, 0, -0.24, z);
      add(
        g,
        plate(
          [
            [-0.42, 0, 0.02],
            [0.42, 0, 0.02],
            [0.42, 0.58, 0.05],
            [x + 0.2, 0.58, 0.02],
            [x + 0.16, 0.69, 0.03],
            [x - 0.12, 0.69, 0.03],
            [x - 0.16, 0.58, 0.02],
            [-0.42, 0.58, 0.05],
          ],
          0.05,
          { bevel: 0.014, ears: true },
        ),
        paint(c, 0.5),
      );
      g.rx = -0.06;
      return g;
    });
    const OUT = 0.66;
    return (t) => {
      const k = clamp((t - 0.14) / 0.3),
        shut = k * k * (1.6 - 0.6 * k),
        open = ease(t, 1.3, 1.8),
        calm = 1 - ease(t, 2.1, 2.65),
        pull = ease(t, 0, 0.14) * (1 - k);
      d.z =
        0.48 +
        OUT * (t < 0 ? 1 : 1 - shut + open) +
        pull * 0.06 +
        wobble(t, 1.76, 14, 6) * 0.04 * calm;
      const hit = wobble(t, 0.44, 17, 6) * calm;
      all.rx = -Math.max(0, hit) * 0.07;
      all.sy = 1 + hit * 0.02;
      const lean = -0.06 + wobble(t, 1.76, 11, 4) * 0.14 * calm;
      files.forEach((g, i) => {
        g.rx = lean;
        g.sy = 1 - ease(t, 0.3, 0.42) * (1 - ease(t, 1.32, 1.5)) * 0.22;
        g.show = d.z > 0.56 || i > 2;
      });
    };
  },
  sound(s) {
    s.hiss(620, 0.3, 0.1, 0.14, 1300, 0.05);
    s.tone(210, 110, 0.12, 0.2, 0.43, "triangle");
    s.hiss(1500, 0.05, 0.09, 0.43, 500, 0.002);
    s.hiss(1100, 0.42, 0.06, 1.32, 600, 0.1);
    s.tone(880, 880, 0.26, 0.04, 0.6);
  },
};
