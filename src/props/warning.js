import { add, group, ball, plate, paint, ease, squash, wobble } from "../engine.js";
import { taper } from "../parts.js";

export const warning = {
  name: "warning",
  title: "Warning sign",
  use: "Warning",
  action: "Jumps and rattles.",
  yaw: -0.25,
  length: 2,
  hold: 0.7,
  make(root) {
    const all = group(root),
      sun = paint("#ffc422", 0.36),
      pale = paint("#ffe07a", 0.4),
      navy = paint("#474c78", 0.4);
    add(
      all,
      plate(
        [
          [-1.06, 0, 0.26],
          [1.06, 0, 0.26],
          [0, 1.86, 0.26],
        ],
        0.3,
        { bevel: 0.09 },
      ),
      sun,
    );
    add(
      all,
      plate(
        [
          [-0.77, 0.16, 0.16],
          [0.77, 0.16, 0.16],
          [0, 1.51, 0.16],
        ],
        0.05,
        { bevel: 0.02 },
      ),
      pale,
      0,
      0,
      0.15,
    );
    const mark = group(all, 0, 0.36, 0.2);
    add(
      mark,
      taper(
        [
          [0, 0.3, 0.07],
          [0, 0.42, 0.082],
          [0, 0.72, 0.11],
        ],
        20,
      ),
      navy,
    );
    add(mark, ball(0.072), navy, 0, 0.3);
    add(mark, ball(0.112), navy, 0, 0.72);
    add(mark, ball(0.105), navy, 0, 0.04);
    return (t) => {
      const dip = ease(t, 0, 0.12) * (1 - ease(t, 0.12, 0.2)),
        calm = 1 - ease(t, 1.4, 1.95),
        hop = t > 0.14 && t < 0.52 ? Math.sin(((t - 0.14) / 0.38) * Math.PI) : 0,
        land = wobble(t, 0.52, 17, 6) * calm;
      all.y = hop * 0.28;
      squash(all, -dip * 0.1 + hop * 0.05 - land * 0.09);
      all.rz =
        t < 0 ? 0 : Math.sin(t * 38) * 0.075 * ease(t, 0.14, 0.22) * (1 - ease(t, 0.45, 0.95));
      mark.y = 0.36 + Math.max(0, wobble(t, 0.5, 14, 5)) * 0.14 * calm;
    };
  },
  sound(s) {
    s.tone(740, 740, 0.1, 0.13, 0.16, "triangle");
    s.tone(740, 740, 0.1, 0.13, 0.34, "triangle");
    s.tone(587, 587, 0.3, 0.11, 0.53, "triangle");
    s.tone(200, 120, 0.09, 0.12, 0.52, "triangle");
  },
};
