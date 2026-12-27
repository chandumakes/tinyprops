import { add, group, box, ball, plate, paint, ease, squash, wobble } from "../engine.js";

export const clapper = {
  name: "clapper",
  title: "Clapperboard",
  use: "Video ready",
  action: "Claps shut and springs open.",
  yaw: -0.25,
  length: 2,
  hold: 0.35,
  make(root) {
    const all = group(root),
      navy = paint("#4a56c8", 0.45),
      white = paint("#fffdf6", 0.5),
      sun = paint("#ffc93c", 0.38),
      W = 0.92;
    add(all, box(1.84, 1.12, 0.2, 0.1), navy, 0, 0.57);
    add(
      all,
      plate(
        [
          [-0.2, -0.27, 0.07],
          [0.32, 0, 0.07],
          [-0.2, 0.27, 0.07],
        ],
        0.12,
        { bevel: 0.04 },
      ),
      sun,
      0,
      0.52,
      0.11,
    );
    const stick = (parent) => {
      add(parent, box(1.84, 0.28, 0.2, 0.07), navy, W, 0.14);
      for (let i = 0; i < 4; i++)
        add(
          parent,
          plate(
            [
              [-0.16, -0.105, 0.01],
              [0.06, -0.105, 0.01],
              [0.16, 0.105, 0.01],
              [-0.06, 0.105, 0.01],
            ],
            0.23,
            { bevel: 0.015 },
          ),
          white,
          0.3 + i * 0.43,
          0.14,
        );
    };
    const low = group(all, -W, 1.1);
    stick(low);
    const top = group(all, -W + 0.08, 1.375),
      arm = group(top, -0.08);
    stick(arm);
    add(all, ball(0.075), sun, -W + 0.12, 1.4, 0.12);
    const OPEN = 0.4;
    return (t) => {
      const wide = ease(t, 0, 0.2),
        k = Math.min(1, Math.max(0, (t - 0.24) / 0.1)),
        shut = k * k,
        open = ease(t, 0.8, 1.25),
        calm = 1 - ease(t, 1.5, 1.95);
      top.rz =
        t < 0
          ? OPEN
          : t < 0.8
            ? (OPEN + wide * 0.22) * (1 - shut) + Math.max(0, wobble(t, 0.34, 26, 9)) * 0.1
            : OPEN * open + wobble(t, 1.2, 15, 6) * 0.06 * calm;
      squash(all, -Math.max(0, wobble(t, 0.34, 20, 8)) * 0.08 * calm);
      all.rz = wobble(t, 0.34, 14, 6) * -0.05 * calm;
    };
  },
  sound(s) {
    s.hiss(1200, 0.1, 0.03, 0.05, 1800, 0.03);
    s.tone(1700, 520, 0.05, 0.2, 0.33, "square");
    s.hiss(2600, 0.07, 0.14, 0.33, 900, 0.002);
    s.tone(260, 150, 0.1, 0.12, 0.335, "triangle");
    s.tone(1175, 1175, 0.1, 0.05, 0.95);
    s.tone(1568, 1568, 0.3, 0.05, 1.05);
  },
};
