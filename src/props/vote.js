import { add, group, box, tube, paint, matte, clamp, ease, squash, wobble } from "../engine.js";

export const vote = {
  name: "vote",
  title: "Ballot box",
  use: "Voted",
  action: "The ballot drops in.",
  yaw: -0.35,
  length: 2.5,
  hold: 0.75,
  make(root) {
    const all = group(root),
      blue = paint("#4b7dff", 0.4),
      light = paint("#7fa4ff", 0.4),
      white = paint("#fffdf6", 0.5),
      green = paint("#37c46b", 0.38),
      tick = (g, s, m, z) => {
        const o = add(
          g,
          tube(
            [
              [-0.24, 0.02, 0],
              [-0.07, -0.16, 0],
              [0.26, 0.2, 0],
            ],
            0.062,
            16,
          ),
          m,
          0,
          0,
          z,
        );
        o.sx = o.sy = s;
        return o;
      };
    add(all, box(1.5, 1, 0.96, 0.13), blue, 0, 0.5);
    add(all, box(1.66, 0.2, 1.1, 0.08), light, 0, 1.05);
    add(all, box(0.98, 0.02, 0.17, 0.008), matte("#24449c"), 0, 1.15);
    const mark = group(all, 0, 0.5, 0.48);
    tick(mark, 1.15, white, 0.02);
    const paper = group(all, 0, 1.1);
    add(paper, box(0.8, 1.02, 0.05, 0.02), white, 0, 0.1);
    const sign = group(paper, 0, 0.28);
    tick(sign, 0.9, green, 0.04);
    return (t) => {
      const lift = ease(t, 0, 0.3),
        k = clamp((t - 0.36) / 0.24),
        fall = k * k,
        home = ease(t, 1.5, 1.95),
        calm = 1 - ease(t, 1.5, 2.4);
      paper.y =
        t < 0
          ? 1.3
          : t < 1.2
            ? 1.3 + lift * 0.16 - fall * 1
            : 0.46 + home * 0.84 + wobble(t, 1.95, 14, 7) * 0.03 * (1 - ease(t, 2.2, 2.45));
      paper.rz = t < 1.2 ? lift * (1 - ease(t, 0.28, 0.38)) * 0.07 : 0;
      squash(all, -Math.max(0, wobble(t, 0.58, 16, 6)) * 0.09 * calm);
      mark.sx = mark.sy = 1 + Math.max(0, wobble(t, 0.72, 12, 5)) * 0.28 * calm;
    };
  },
  sound(s) {
    s.hiss(1700, 0.12, 0.04, 0.05, 2400, 0.04);
    s.hiss(1500, 0.2, 0.07, 0.36, 700, 0.02);
    s.tone(190, 110, 0.1, 0.16, 0.58, "triangle");
    s.tone(1047, 1047, 0.1, 0.07, 0.74);
    s.tone(1397, 1397, 0.3, 0.07, 0.84);
    s.hiss(900, 0.3, 0.025, 1.55, 1500, 0.08);
  },
};
