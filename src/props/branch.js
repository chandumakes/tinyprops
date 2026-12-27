import { add, group, ball, tube, paint, clamp, ease, wobble } from "../engine.js";
import { curve } from "../parts.js";

export const branch = {
  name: "branch",
  title: "Branches",
  use: "Branch merged",
  action: "The side branch joins the main one.",
  yaw: -0.3,
  length: 2.4,
  hold: 1.2,
  make(root) {
    const all = group(root, 0, 0),
      violet = paint("#7a5cff", 0.36),
      green = paint("#2ec868", 0.36),
      white = paint("#ffffff", 0.4),
      sun = paint("#ffc93c", 0.32),
      X = -0.42,
      side = curve(
        [
          [0.5, 0.3, 0],
          [0.5, 0.72, 0],
          [0.42, 1.04, 0],
          [0.05, 1.3, 0],
          [X, 1.52, 0],
        ],
        9,
      );
    add(
      all,
      tube(
        [
          [X, 0.24, 0],
          [X, 1.76, 0],
        ],
        0.105,
        18,
      ),
      violet,
    );
    add(all, tube(side, 0.105, 18), green);
    const knot = (x, y, m) => {
      const g = group(all, x, y);
      add(g, ball(0.25), m).sz = 0.85;
      add(g, ball(0.12), white, 0, 0, 0.145).sz = 0.8;
      return g;
    };
    knot(X, 0.24, violet);
    const from = knot(0.5, 0.3, green),
      end = knot(X, 1.6, violet),
      run = add(all, ball(0.18), sun);
    return (t) => {
      const calm = 1 - ease(t, 1.6, 2.3),
        k = clamp((t - 0.16) / 0.62),
        e = k * k * (3 - 2 * k),
        f = e * (side.length - 1),
        i = Math.min(side.length - 2, Math.floor(f));
      run.show = t > 0.1 && t < 0.8;
      [run.x, run.y] = side[i].map((v, j) => v + (side[i + 1][j] - v) * (f - i));
      run.z = 0.05;
      const a = wobble(t, 0.04, 15, 6) * calm,
        b = wobble(t, 0.76, 14, 4.6) * calm;
      from.sx = from.sy = 1 + a * 0.24;
      end.sx = end.sy = end.sz = 1 + b * 0.34;
      all.rz = wobble(t, 0.78, 10, 4) * 0.06 * calm;
      all.y = Math.max(0, wobble(t, 0.78, 10, 4.5)) * 0.1 * calm;
    };
  },
  sound(s) {
    s.tone(440, 460, 0.06, 0.1, 0.05, "triangle");
    s.tone(420, 940, 0.58, 0.06, 0.17, "sine", 0.06);
    s.tone(784, 784, 0.1, 0.11, 0.77, "triangle");
    s.tone(1175, 1175, 0.36, 0.1, 0.88, "triangle");
  },
};
