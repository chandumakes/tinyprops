import { add, group, ball, box, plate, paint, ease, wobble } from "../engine.js";
import { pen, slab, stroke, TICK } from "../parts.js";

export const terminal = {
  name: "terminal",
  title: "Terminal",
  use: "Build passed",
  action: "Types a few lines, then a tick.",
  yaw: -0.28,
  length: 2.8,
  hold: 1.5,
  make(root) {
    const all = group(root, 0, 0.86),
      dark = paint("#434b86", 0.42),
      top = paint("#e7ebf5", 0.45),
      green = paint("#4be38a", 0.4),
      white = paint("#f2f5ff", 0.5),
      pink = paint("#ff8fb0", 0.4),
      sky = paint("#6cc0ff", 0.4);
    add(all, plate(slab(2.1, 1.62, 0.18), 0.18, { bevel: 0.05 }), dark);
    add(
      all,
      plate(
        [
          [-1.05, 0.47, 0.02],
          [1.05, 0.47, 0.02],
          [1.05, 0.81, 0.18],
          [-1.05, 0.81, 0.18],
        ],
        0.22,
        { bevel: 0.05 },
      ),
      top,
    );
    ["#ff5f57", "#ffc02e", "#2ec868"].forEach((c, i) => {
      const o = add(all, ball(0.07), paint(c, 0.35), -0.86 + i * 0.2, 0.64, 0.11);
      o.sz = 0.5;
    });
    const prompt = pen(
        group(all, -0.8, 0.2, 0.11),
        stroke([
          [-0.08, 0.12],
          [0.06, 0],
          [-0.08, -0.12],
        ]),
        0.035,
        green,
      ),
      lines = [
        [-0.58, 0.2, 0.62, white],
        [-0.86, -0.1, 0.5, pink],
        [-0.28, -0.1, 0.56, sky],
        [-0.86, -0.4, 0.74, white],
      ].map(([x, y, w, m]) => {
        const g = group(all, x, y, 0.1);
        add(g, box(w, 0.1, 0.05, 0.024), m, w / 2);
        return g;
      }),
      mark = group(all, 0.62, -0.36, 0.14);
    mark.sx = mark.sy = 0.62;
    const tick = pen(mark, TICK, 0.115, green);
    prompt(1);
    return (t) => {
      const calm = 1 - ease(t, 2, 2.7),
        when = [0.32, 0.56, 0.72, 0.92];
      lines.forEach((g, i) => {
        const k =
          t < 0
            ? 1
            : t < 0.28
              ? 1 - ease(t, 0.02 * i, 0.16 + 0.02 * i)
              : ease(t, when[i], when[i] + 0.18);
        g.show = k > 0.01;
        g.sx = Math.max(0.01, k);
      });
      tick(t < 0 ? 1 : t < 0.3 ? 1 - ease(t, 0, 0.14) : ease(t, 1.2, 1.42));
      const p = wobble(t, 1.4, 14, 5) * calm;
      mark.sx = mark.sy = 0.62 * (1 + p * 0.25);
      all.y = 0.86 + Math.max(0, p) * 0.09;
      all.rz = p * 0.025;
    };
  },
  sound(s) {
    for (let i = 0; i < 11; i++)
      s.hiss(2600 + ((i * 37) % 5) * 260, 0.022, 0.075, 0.33 + i * 0.072, 1500, 0.002);
    [784, 1047, 1568].forEach((n, i) =>
      s.tone(n, n, i > 1 ? 0.38 : 0.1, 0.075, 1.24 + i * 0.09, "triangle"),
    );
  },
};
