import { add, group, plate, paint, clamp, ease, spring, wobble } from "../engine.js";
import { heart, puff } from "../parts.js";

export const letter = {
  name: "letter",
  title: "Invitation",
  use: "Invited",
  action: "Opens up and the card pops out.",
  yaw: -0.25,
  length: 2.7,
  hold: 1.4,
  make(root) {
    const all = group(root),
      W = 0.95,
      H = 1.12,
      pink = paint("#ff7599", 0.45),
      light = paint("#ff9ab4", 0.45),
      cream = paint("#fffaf0", 0.5),
      red = paint("#ff4a5f", 0.35);
    add(
      all,
      plate(
        [
          [-W, 0, 0.12],
          [W, 0, 0.12],
          [W, H, 0.03],
          [-W, H, 0.03],
        ],
        0.07,
        { bevel: 0.02 },
      ),
      pink,
      0,
      0,
      -0.08,
    );
    const cardG = group(all);
    add(
      cardG,
      plate(
        [
          [-0.6, 0, 0.08],
          [0.6, 0, 0.08],
          [0.6, 1, 0.08],
          [-0.6, 1, 0.08],
        ],
        0.06,
        { bevel: 0.02 },
      ),
      cream,
    );
    add(cardG, puff(heart(0.25), 0.13), red, 0, 0.66, 0.05);
    add(
      all,
      plate(
        [
          [-W, 0, 0.12],
          [W, 0, 0.12],
          [W, H, 0.03],
          [0, 0.42, 0.12],
          [-W, H, 0.03],
        ],
        0.08,
        { bevel: 0.025, ears: true },
      ),
      light,
      0,
      0,
      0.09,
    );
    // The flap is as wide as the envelope and grows out of its top edge: behind the card when open, in front when shut.
    const hinge = group(all, 0, H - 0.03, 0.035);
    add(
      hinge,
      plate(
        [
          [-W, 0, 0.02],
          [W, 0, 0.02],
          [W * 0.93, 0.1, 0.1],
          [0, 0.98, 0.17],
          [-W * 0.93, 0.1, 0.1],
        ],
        0.07,
        { bevel: 0.02 },
      ),
      pink,
      0,
      0,
      -0.115,
    );
    return (t) => {
      const down = ease(t, 0, 0.28),
        shut = ease(t, 0.26, 0.5) * (1 - ease(t, 0.84, 1.02)),
        up = spring(t, 1, 13, 6),
        calm = 1 - ease(t, 2.1, 2.65);
      cardG.y = 0.05 + (t < 0 ? 1 : t < 1 ? 1 - down : 1 + (up - 1) * calm) * 0.68;
      hinge.rx = shut * Math.PI;
      all.sy =
        1 -
        ease(t, 0.5, 0.8) * (1 - ease(t, 0.84, 0.92)) * 0.06 +
        wobble(t, 0.92, 18, 6) * 0.05 * calm;
      all.rz = clamp(t) ? wobble(t, 1, 12, 5) * 0.04 * calm : 0;
    };
  },
  sound(s) {
    s.hiss(1500, 0.18, 0.05, 0.02, 900, 0.04);
    s.hiss(900, 0.12, 0.05, 0.3, 600, 0.03);
    s.hiss(1200, 0.14, 0.06, 0.84, 2800, 0.03);
    s.tone(420, 880, 0.12, 0.1, 1, "triangle");
    [1047, 1319, 1568].forEach((n, i) => s.tone(n, n, i > 1 ? 0.4 : 0.1, 0.06, 1.12 + i * 0.09));
  },
};
