import { add, group, ball, cyl, plate, paint, ease, wobble } from "../engine.js";
import { arc, figure } from "../parts.js";

export const note = {
  name: "note",
  title: "Torn banknote",
  use: "Payment failed",
  action: "Rips in two.",
  yaw: -0.2,
  length: 2.6,
  hold: 1.3,
  make(root) {
    const all = group(root, 0, 0.86),
      green = paint("#3ccb77", 0.45),
      pale = paint("#c9f5d8", 0.5),
      white = paint("#fffdf4", 0.45),
      H = 0.58,
      W = 1.06,
      zig = [
        [0.1, -H],
        [-0.1, -0.35],
        [0.1, -0.12],
        [-0.1, 0.12],
        [0.1, 0.35],
        [-0.06, H],
      ];
    // Both halves share the same jagged edge, so they fit.
    const half = [-1, 1].map((g) => {
      const o = group(all),
        edge = zig.map(([x, y]) => [x, y, 0.015]),
        pts =
          g < 0
            ? [[-W, -H, 0.12], ...edge, [-W, H, 0.12]]
            : [...edge.slice().reverse(), [W, -H, 0.12], [W, H, 0.12]].map((p) => p);
      add(
        o,
        plate(g < 0 ? pts : [[W, H, 0.12], ...edge.slice().reverse(), [W, -H, 0.12]], 0.13, {
          bevel: 0.03,
          ears: true,
        }),
        green,
      );
      return o;
    });
    const sign = group(half[0], -0.5, 0, 0.07);
    figure(sign, "$", 0.09, white, 0, 0, 0, 0.78);
    const ring = group(half[1], 0.56, 0, 0.07);
    add(ring, arc(0.24, 0.05), pale);
    add(ring, ball(0.07), pale).sz = 0.5;
    const pose = (k) => {
      half[0].x = -0.13 * k;
      half[1].x = 0.13 * k;
      half[0].rz = 0.15 * k;
      half[1].rz = -0.2 * k;
      half[0].y = 0.05 * k;
      half[1].y = -0.09 * k;
      half[1].z = 0.02 * k;
    };
    return (t) => {
      const join = ease(t, 0, 0.34),
        rip = ease(t, 0.74, 0.9),
        calm = 1 - ease(t, 1.9, 2.5),
        strain = t < 0 ? 0 : ease(t, 0.4, 0.52) * (1 - ease(t, 0.74, 0.8));
      pose((t < 0 ? 1 : t < 0.7 ? 1 - join : rip) + wobble(t, 0.88, 13, 5) * 0.32 * calm);
      all.x = t < 0 ? 0 : Math.sin(t * 60) * 0.03 * strain;
      all.y = 0.86 + Math.max(0, wobble(t, 0.8, 9, 4)) * 0.1 * calm;
    };
  },
  sound(s) {
    s.hiss(1300, 0.16, 0.03, 0.1, 900, 0.05);
    s.tone(300, 420, 0.3, 0.04, 0.42, "triangle", 0.05);
    for (let i = 0; i < 4; i++) s.hiss(3400 - i * 400, 0.05, 0.13, 0.74 + i * 0.035, 1800, 0.002);
    s.tone(330, 311, 0.14, 0.1, 0.98, "triangle");
    s.tone(247, 220, 0.34, 0.1, 1.14, "triangle");
  },
};
