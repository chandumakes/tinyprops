import { add, group, ball, plate, tube, paint, ease, wobble } from "../engine.js";
import { arc, curve } from "../parts.js";

export const tag = {
  name: "tag",
  title: "Price tag",
  use: "Price drop",
  action: "Drops with a bounce.",
  yaw: -0.2,
  length: 2.5,
  hold: 1.05,
  make(root) {
    const all = group(root, -0.08, 0.98),
      low = group(all),
      orange = paint("#ff8126", 0.38),
      white = paint("#fffaf0", 0.5),
      sun = paint("#ffd23f", 0.4),
      green = paint("#35c768", 0.36);
    low.rz = -0.42;
    add(
      low,
      plate(
        [
          [-0.6, -0.86, 0.16],
          [0.6, -0.86, 0.16],
          [0.6, 0.42, 0.16],
          [0.24, 0.86, 0.14],
          [-0.24, 0.86, 0.14],
          [-0.6, 0.42, 0.16],
        ],
        0.22,
        { bevel: 0.055 },
      ),
      orange,
    );
    add(low, arc(0.11, 0.04), white, 0, 0.6, 0.11);
    add(
      low,
      tube(
        curve(
          [
            [0, 0.6, 0.13],
            [0.06, 0.86, 0.16],
            [0.03, 1.08, 0.02],
            [-0.1, 1.12, -0.1],
            [-0.1, 0.86, -0.16],
            [0, 0.6, -0.13],
          ],
          7,
        ),
        0.03,
        12,
      ),
      sun,
    );
    const off = group(low, -0.02, -0.2, 0.11);
    add(
      off,
      tube(
        [
          [-0.25, -0.36, 0],
          [0.25, 0.36, 0],
        ],
        0.075,
        16,
      ),
      white,
    );
    for (const g of [-1, 1]) add(off, arc(0.135, 0.07), white, g * 0.27, g * -0.24);
    const arrow = group(root, 0.74, 0.56, 0.3);
    add(
      arrow,
      plate(
        [
          [-0.16, 0.5, 0.06],
          [0.16, 0.5, 0.06],
          [0.16, 0.02, 0.02],
          [0.42, 0.02, 0.08],
          [0, -0.46, 0.09],
          [-0.42, 0.02, 0.08],
          [-0.16, 0.02, 0.02],
        ],
        0.22,
        { bevel: 0.055, ears: true },
      ),
      green,
    );
    return (t) => {
      const lift = ease(t, 0, 0.3),
        k = Math.min(1, Math.max(0, (t - 0.4) / 0.24)),
        up = lift * (1 - k * k),
        calm = 1 - ease(t, 1.7, 2.45),
        hit = wobble(t, 0.64, 15, 5) * calm;
      all.y = 0.98 + up * 0.24 + Math.max(0, hit) * 0.12;
      low.rz = -0.42 + up * 0.16 - wobble(t, 0.64, 10, 3.6) * 0.16 * calm;
      low.sy = 1 - hit * 0.07;
      low.sx = 1 + hit * 0.04;
      const d = ease(t, 0.1, 0.36) * (1 - ease(t, 0.74, 0.88));
      arrow.y = 0.56 + d * 0.5 - wobble(t, 0.86, 17, 5.5) * 0.13 * calm;
      arrow.sy = 1 + ease(t, 0.74, 0.82) * (1 - ease(t, 0.82, 0.95)) * 0.14;
    };
  },
  sound(s) {
    s.hiss(1800, 0.14, 0.04, 0.04, 2600, 0.04);
    s.tone(1040, 420, 0.24, 0.08, 0.4, "sine", 0.03);
    s.tone(300, 200, 0.09, 0.12, 0.64, "triangle");
    s.tone(1568, 1568, 0.1, 0.06, 0.87);
    s.tone(2093, 2093, 0.34, 0.06, 0.97);
  },
};
