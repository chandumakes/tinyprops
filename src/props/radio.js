import { add, group, box, ball, cyl, tube, paint, ease, squash } from "../engine.js";
import { curve } from "../parts.js";

export const radio = {
  name: "radio",
  title: "Radio",
  use: "Live now",
  action: "Bounces to the beat.",
  yaw: -0.3,
  length: 2.6,
  hold: 0.9,
  make(root) {
    const all = group(root),
      mint = paint("#27c9b0", 0.38),
      cream = paint("#fff6e4", 0.5),
      sun = paint("#ffc93c", 0.38),
      red = paint("#ff4858", 0.35),
      soft = paint("#ffe0a0", 0.5),
      white = paint("#ffffff", 0.4),
      P = Math.PI / 2;
    add(all, box(1.9, 1.14, 0.66, 0.2), mint, 0, 0.6);
    add(all, box(1.62, 0.86, 0.1, 0.045), cream, 0, 0.6, 0.31);
    const cone = group(all, -0.36, 0.6, 0.36);
    add(cone, cyl(0.36, 0.36, 0.06, 0.025), sun).rx = P;
    const middle = add(cone, ball(0.2, 1), soft);
    middle.sz = 0.45;
    middle.z = 0.03;
    const dial = group(all, 0.42, 0.78, 0.36);
    add(dial, box(0.6, 0.24, 0.05, 0.02), white);
    const needle = add(dial, box(0.05, 0.18, 0.04, 0.015), red, 0.08, 0, 0.03);
    const knobs = [-1, 1].map((g) => {
      const k = group(all, 0.42 + g * 0.17, 0.4, 0.38);
      add(k, cyl(0.115, 0.115, 0.1, 0.03), g < 0 ? red : mint).rx = P;
      return k;
    });
    add(
      all,
      tube(
        curve(
          [
            [-0.62, 1.08, 0],
            [-0.56, 1.4, 0],
            [-0.35, 1.46, 0],
            [0.1, 1.46, 0],
            [0.31, 1.4, 0],
            [0.37, 1.08, 0],
          ],
          7,
        ),
        0.062,
        14,
      ),
      cream,
    );
    const mast = group(all, 0.72, 1.12, -0.1),
      rod = paint("#e9edf3", 0.3);
    add(
      mast,
      tube(
        [
          [0, 0, 0],
          [0, 0.92, 0],
        ],
        0.035,
        12,
      ),
      rod,
    );
    const lamp = paint("#ff4858", 0.3),
      tip = add(mast, ball(0.1), lamp, 0, 0.95);
    mast.rz = -0.3;
    return (t) => {
      const on = t < 0 ? 0 : ease(t, 0, 0.12) * (1 - ease(t, 2.1, 2.55)),
        b = t < 0 ? 0 : Math.abs(Math.sin((t * Math.PI) / 0.5)) * on,
        hit = t < 0 ? 0 : Math.max(0, Math.cos((t * Math.PI * 2) / 0.5)) ** 3 * on;
      all.y = b * 0.13;
      squash(all, b * 0.05 - hit * 0.07);
      all.rz = t < 0 ? 0 : Math.sin((t * Math.PI) / 0.5) * 0.05 * on;
      mast.rz = -0.3 + (t < 0 ? 0 : Math.sin((t * Math.PI) / 0.5 - 0.8) * 0.13 * on);
      cone.sx = cone.sy = 1 + hit * 0.12;
      middle.sz = 0.45 + hit * 0.4;
      needle.x = 0.08 + (t < 0 ? 0 : Math.sin(t * 2.4) * 0.16 * on);
      knobs[0].rz = needle.x * 6;
      tip.sx = tip.sy = tip.sz = 1 + hit * 0.35;
    };
  },
  sound(s) {
    for (let i = 0; i < 4; i++) {
      s.tone(150, 62, 0.13, 0.17, i * 0.5 + 0.02, "sine");
      s.hiss(5200, 0.04, 0.035, i * 0.5 + 0.27, 6000, 0.01);
    }
    [523, 659, 784, 659, 784, 1047, 784].forEach((n, i) =>
      s.tone(n, n, 0.13, 0.05, 0.04 + i * 0.25, "triangle"),
    );
  },
};
