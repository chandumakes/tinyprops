import { add, group, ball, plate, paint, ease, spring, wobble } from "../engine.js";
import { slab } from "../parts.js";

export const picture = {
  name: "picture",
  title: "Photo",
  use: "Photo added",
  action: "The sun comes up over the hills.",
  yaw: -0.3,
  length: 2.5,
  hold: 1.05,
  make(root) {
    const all = group(root, 0, 0.86),
      white = paint("#fffdf7", 0.45),
      skyM = paint("#7fcbff", 0.5),
      day = skyM.c,
      dusk = [0.42, 0.3, 0.72];
    add(all, plate(slab(2.06, 1.66, 0.2), 0.16, { bevel: 0.05 }), white);
    add(all, plate(slab(1.8, 1.4, 0.1), 0.06, { bevel: 0.015 }), skyM, 0, 0, 0.07);
    const sun = add(all, ball(0.2), paint("#ffcf33", 0.4), 0.48, 0.36, 0.09);
    sun.sz = 0.16;
    add(
      all,
      plate(
        [
          [-0.32, -0.7, 0.02],
          [0.9, -0.7, 0.1],
          [0.9, -0.2, 0.05],
          [0.5, 0.1, 0.16],
        ],
        0.08,
        { bevel: 0.03 },
      ),
      paint("#35b86a", 0.5),
      0,
      0,
      0.13,
    );
    add(
      all,
      plate(
        [
          [-0.9, -0.7, 0.1],
          [0.5, -0.7, 0.02],
          [-0.28, 0.28, 0.16],
          [-0.9, -0.36, 0.05],
        ],
        0.1,
        { bevel: 0.035 },
      ),
      paint("#5fd884", 0.5),
      0,
      0,
      0.17,
    );
    return (t) => {
      const down = ease(t, 0, 0.34),
        up = spring(t, 0.5, 8.5, 5),
        calm = 1 - ease(t, 1.8, 2.45),
        k = t < 0 ? 1 : t < 0.5 ? 1 - down : 1 + (up - 1) * calm;
      sun.y = -0.4 + 0.76 * k;
      sun.x = 0.48 + (1 - k) * 0.08;
      sun.show = k > 0.1;
      const n = Math.max(0, Math.min(1, 1 - k));
      skyM.c = day.map((v, i) => v + (dusk[i] - v) * n * 0.85);
      all.rz = wobble(t, 0.8, 11, 4.5) * 0.04 * calm;
      all.y = 0.86 + Math.max(0, wobble(t, 0.8, 10, 4.5)) * 0.08 * calm;
    };
  },
  sound(s) {
    s.tone(620, 300, 0.28, 0.05, 0.03, "sine", 0.03);
    s.tone(330, 880, 0.4, 0.07, 0.5, "sine", 0.06);
    [784, 988, 1319].forEach((n, i) => s.tone(n, n, i > 1 ? 0.42 : 0.12, 0.06, 0.82 + i * 0.1));
  },
};
