import {
  add,
  group,
  box,
  ball,
  lathe,
  cyl,
  tube,
  paint,
  clamp,
  ease,
  toss,
  wobble,
} from "../engine.js";
import { curve } from "../parts.js";

export const cap = {
  name: "cap",
  title: "Graduation cap",
  use: "Course finished",
  action: "Gets thrown in the air.",
  yaw: -0.35,
  length: 2.6,
  hold: 0.55,
  make(root) {
    const all = group(root, 0, 0.78),
      g = group(all),
      blue = paint("#5667f5", 0.42),
      deep = paint("#4353dd", 0.45),
      sun = paint("#ffc93c", 0.4);
    g.rx = 0.42;
    g.rz = 0.1;
    add(
      g,
      lathe([
        [0, -0.5],
        [0.6, -0.52, 0.05],
        [0.56, 0.1, 0.03],
        [0, 0.1],
      ]),
      deep,
    );
    const board = add(g, box(1.52, 0.13, 1.52, 0.05), blue, 0, 0.14);
    board.ry = Math.PI / 4;
    add(g, ball(0.11, 0.6), sun, 0, 0.22);
    add(
      g,
      tube(
        curve(
          [
            [0, 0.24, 0],
            [0.4, 0.235, 0.22],
            [0.76, 0.23, 0.44],
          ],
          6,
        ),
        0.036,
        12,
      ),
      sun,
    );
    const tassel = group(g, 0.77, 0.22, 0.45);
    add(tassel, ball(0.05), sun);
    add(
      tassel,
      tube(
        [
          [0, 0, 0],
          [0, -0.34, 0],
        ],
        0.036,
        12,
      ),
      sun,
    );
    add(tassel, ball(0.09), sun, 0, -0.36);
    add(tassel, cyl(0.075, 0.135, 0.3, 0.03), sun, 0, -0.53);
    return (t) => {
      const k = clamp((t - 0.18) / 0.95),
        dip = ease(t, 0, 0.16) * (1 - ease(t, 0.16, 0.24)),
        up = toss(t, 0.18, 1.13),
        calm = 1 - ease(t, 1.9, 2.5),
        land = wobble(t, 1.13, 15, 6) * calm;
      all.y = 0.78 - dip * 0.1 + up * 0.72 + Math.max(0, wobble(t, 1.13, 11, 5)) * 0.1 * calm;
      g.ry = k * k * (3 - 2 * k) * Math.PI * 2;
      g.rx = 0.42 - up * 0.2;
      g.rz = 0.1 + Math.sin(k * Math.PI * 2) * 0.3 + land * 0.12;
      g.sy = 1 - dip * 0.1 - land * 0.07;
      tassel.rz = Math.sin(k * Math.PI) * 1.1 + wobble(t, 1.13, 9, 2.6) * 0.55 * calm - 0.1;
      tassel.rx = -0.42 + up * 0.5;
    };
  },
  sound(s) {
    s.hiss(700, 0.3, 0.06, 0.16, 2200, 0.06);
    [784, 988, 1175, 1568].forEach((n, i) =>
      s.tone(n, n, i > 2 ? 0.5 : 0.11, 0.065, 0.36 + i * 0.11, "triangle"),
    );
    s.tone(210, 130, 0.09, 0.13, 1.13, "triangle");
  },
};
