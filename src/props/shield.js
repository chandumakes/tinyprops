import { add, group, ball, paint, tube, clamp, ease, wobble } from "../engine.js";
import { puff } from "../parts.js";

export const shield = {
  name: "shield",
  title: "Shield",
  use: "Protected",
  action: "A pebble bounces right off it.",
  yaw: -0.4,
  length: 2,
  hold: 0.5,
  make(root) {
    const all = group(root, 0, 0.98),
      line = (k) => [
        [-0.76 * k, 0.72 * k, 0.16],
        [0, 0.95 * k, 0.4],
        [0.76 * k, 0.72 * k, 0.16],
        [0.74 * k, -0.1 * k, 0.5],
        [0, -0.97 * k, 0.12],
        [-0.74 * k, -0.1 * k, 0.5],
      ];
    add(all, puff(line(1), 0.5, 5), paint("#1f56b5"));
    add(all, puff(line(0.83), 0.56, 5), paint("#4a9bf5"));
    add(
      all,
      tube(
        [
          [-0.3, 0.04, 0.29],
          [-0.08, -0.2, 0.3],
          [0.34, 0.3, 0.29],
        ],
        0.075,
        18,
      ),
      paint("#ffffff"),
    );
    const stone = add(root, ball(0.17), paint("#f0692a"));
    return (t) => {
      const a = clamp((t - 0.02) / 0.33),
        b = clamp((t - 0.35) / 0.75),
        hit = t > 0.35;
      stone.show = t > 0.02 && t < 1.1;
      stone.x = hit ? 0.35 + b * 1.5 : 1.5 - a * 1.15;
      stone.z = hit ? 0.45 + b * 1.1 : 2.1 - a * 1.65;
      stone.y = hit ? 1.15 + b * 1.1 - b * b * 2.1 : 1.7 - a * 0.55;
      stone.sx = stone.sy = stone.sz = Math.max(0.001, ease(a, 0, 0.25) * (1 - ease(b, 0.7, 1)));
      all.rx = -wobble(t, 0.35, 15, 4) * 0.3;
      all.ry = wobble(t, 0.35, 13, 4) * 0.28;
      all.z = -wobble(t, 0.35, 12, 5) * 0.2;
      const k = 1 + wobble(t, 0.35, 30, 8) * 0.06;
      all.sx = all.sy = k;
    };
  },
  sound(s) {
    s.hiss(900, 0.28, 0.05, 0.06, 2200);
    s.tone(620, 600, 0.5, 0.12, 0.35);
    s.tone(1240, 1210, 0.3, 0.06, 0.35);
    s.tone(180, 90, 0.1, 0.2, 0.35, "triangle");
  },
};
