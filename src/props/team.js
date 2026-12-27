import { add, group, ball, lathe, tube, paint, ink, ease, spring, wobble } from "../engine.js";
import { curve } from "../parts.js";

export const team = {
  name: "team",
  title: "Team",
  use: "Member added",
  action: "A new face pops up.",
  yaw: -0.2,
  length: 2.5,
  hold: 1,
  make(root) {
    const all = group(root),
      blush = paint("#ff9f9f", 0.5),
      person = (x, z, s, c, skin) => {
        const g = group(all, x, 0, z),
          b = group(g);
        b.sx = b.sy = b.sz = s;
        add(
          b,
          lathe([
            [0, 0],
            [0.52, 0, 0.08],
            ...Array.from({ length: 12 }, (_, i) => {
              const a = ((i / 11) * Math.PI) / 2;
              return [Math.cos(a) * 0.5 + 0.02 * (1 - i / 11), 0.16 + Math.sin(a) * 0.62];
            }),
          ]),
          paint(c, 0.42),
        );
        const h = group(b, 0, 1.12);
        add(h, ball(0.4), paint(skin, 0.45));
        for (const g of [-1, 1]) {
          add(h, ball(0.048), ink, g * 0.14, 0.05, 0.37);
          const o = add(h, ball(0.055, 0.7), blush, g * 0.24, -0.06, 0.315);
          o.sz = 0.4;
        }
        add(
          h,
          tube(
            curve(
              [
                [-0.09, -0.07, 0.385],
                [0, -0.115, 0.385],
                [0.09, -0.07, 0.385],
              ],
              5,
            ),
            0.02,
            8,
          ),
          ink,
        );
        return [g, h];
      };
    const a = person(-0.66, -0.3, 0.98, "#2f8bff", "#ffd9b0"),
      b = person(0.66, -0.3, 0.98, "#ff6f91", "#c98a5e"),
      c = person(0, 0.32, 1.12, "#ffbe2e", "#f0b889");
    return (t) => {
      const down = ease(t, 0, 0.26),
        up = spring(t, 0.5, 14, 5.8),
        calm = 1 - ease(t, 1.8, 2.45),
        k = t < 0 ? 1 : t < 0.5 ? 1 - down : 1 + (up - 1) * calm;
      const g = c[0];
      g.show = k > 0.02;
      g.sx = g.sz = Math.max(0.02, Math.min(1.05, k));
      g.sy = Math.max(0.02, k);
      const look = ease(t, 0.3, 0.5) * (1 - ease(t, 1.5, 1.95));
      a[1].ry = look * 0.5;
      b[1].ry = -look * 0.5;
      for (const [o, d] of [
        [a, 0.72],
        [b, 0.84],
      ])
        o[0].y = Math.max(0, wobble(t, d, 12, 4)) * 0.24 * calm;
      c[1].rz = wobble(t, 0.6, 10, 3.6) * 0.16 * calm;
    };
  },
  sound(s) {
    s.tone(520, 260, 0.16, 0.05, 0.03, "sine");
    s.tone(330, 990, 0.12, 0.15, 0.5, "triangle");
    s.tone(784, 900, 0.08, 0.07, 0.76, "triangle");
    s.tone(988, 1130, 0.1, 0.07, 0.88, "triangle");
    s.tone(1319, 1319, 0.28, 0.05, 1);
  },
};
