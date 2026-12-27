import { add, group, tube, paint, clamp, ease, spring, wobble } from "../engine.js";
import { pen, stroke } from "../parts.js";

export const progress = {
  name: "progress",
  title: "Progress bar",
  use: "In progress",
  action: "Empties, then fills up in steps.",
  yaw: -0.3,
  length: 2.6,
  hold: 1.5,
  make(root) {
    const all = group(root, 0, 0.72),
      shell = paint("#fffdf7", 0.42),
      dent = paint("#d3dcee", 0.55),
      blue = paint("#2f8bff", 0.32),
      shine = paint("#8fc4ff", 0.35),
      W = 0.8;
    add(
      all,
      tube(
        [
          [-W, 0, 0],
          [W, 0, 0],
        ],
        0.34,
        32,
      ),
      shell,
    );
    const bed = add(
      all,
      tube(
        [
          [-W, 0, 0],
          [W, 0, 0],
        ],
        0.235,
        24,
      ),
      dent,
      0,
      0,
      0.17,
    );
    bed.sz = 0.8;
    const bar = group(all, 0, 0, 0.22),
      fill = pen(
        bar,
        stroke(
          [
            [-W, 0],
            [W, 0],
          ],
          0.025,
        ),
        0.215,
        blue,
      ),
      glint = pen(
        group(all, 0, 0.09, 0.41),
        stroke(
          [
            [-W, 0],
            [W, 0],
          ],
          0.025,
        ),
        0.03,
        shine,
      ),
      AT = 0.68;
    return (t) => {
      const calm = 1 - ease(t, 2, 2.5),
        step = (a, from, by) =>
          t < a ? 0 : from * 0 + by * (1 + (spring(t, a, 15, 8) - 1) * calm),
        k =
          t < 0
            ? AT
            : t < 0.4
              ? 0.015 + (AT - 0.015) * (1 - ease(t, 0, 0.3))
              : 0.015 + step(0.4, 0, 0.2) + step(0.78, 0, 0.16) + step(1.16, 0, AT - 0.375);
      fill(clamp(k, 0.015, 0.99));
      glint(clamp(k, 0.015, 0.99));
      const p = (wobble(t, 0.42, 18, 8) + wobble(t, 0.8, 18, 8) + wobble(t, 1.18, 18, 7)) * calm;
      all.sy = 1 + p * 0.05;
      all.sx = 1 - p * 0.02;
    };
  },
  sound(s) {
    s.tone(700, 260, 0.26, 0.05, 0.02, "sine", 0.03);
    [
      [0.4, 440],
      [0.78, 554],
      [1.16, 740],
    ].forEach(([a, f], i) => s.tone(f * 0.7, f, i > 1 ? 0.34 : 0.13, 0.13, a, "triangle", 0.008));
  },
};
