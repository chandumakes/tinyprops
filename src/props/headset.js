import { add, group, ball, cyl, tube, paint, ease, wobble } from "../engine.js";
import { arc, curve } from "../parts.js";

export const headset = {
  name: "headset",
  title: "Headset",
  use: "Support online",
  action: "The mic swings down.",
  yaw: -0.4,
  length: 2.4,
  hold: 1.1,
  make(root) {
    const all = group(root, 0, 0.95),
      violet = paint("#7d63ff", 0.38),
      soft = paint("#fff6ea", 0.5),
      pink = paint("#ff7aa5", 0.38),
      R = 0.74,
      P = Math.PI / 2;
    add(all, arc(R, 0.11, -0.02, 0.52), violet, 0, 0.12);
    add(all, arc(R - 0.06, 0.075, 0.1, 0.4), soft, 0, 0.1);
    const cups = [-1, 1].map((g) => {
      const c = group(all, g * R, 0);
      add(c, cyl(0.4, 0.4, 0.2, 0.08), violet, g * 0.07).rz = P;
      add(c, cyl(0.36, 0.36, 0.2, 0.09), soft, g * -0.1).rz = P;
      add(c, cyl(0.19, 0.19, 0.06, 0.025), pink, g * 0.185).rz = P;
      return c;
    });
    const arm = group(all, -R, -0.02, 0.1);
    add(
      arm,
      tube(
        curve(
          [
            [-0.02, -0.1, 0.16],
            [0.02, -0.44, 0.34],
            [0.26, -0.66, 0.5],
            [0.52, -0.7, 0.56],
          ],
          8,
        ),
        0.052,
        12,
      ),
      violet,
    );
    add(arm, ball(0.13, 0.8), pink, 0.58, -0.7, 0.57);
    return (t) => {
      const lift = ease(t, 0, 0.3),
        down = ease(t, 0.55, 0.85),
        calm = 1 - ease(t, 1.7, 2.35),
        k = lift * (1 - down);
      arm.rx = -k * 1.5 + wobble(t, 0.82, 14, 5) * 0.14 * calm;
      all.rz = k * 0.1 + wobble(t, 0.85, 9, 3.6) * 0.09 * calm;
      all.y = 0.95 + Math.max(0, wobble(t, 0.9, 10, 4)) * 0.13 * calm;
      cups.forEach((c, i) => {
        const p = 1 + Math.max(0, wobble(t, 0.95 + i * 0.08, 13, 5)) * 0.12 * calm;
        c.sy = c.sz = p;
      });
    };
  },
  sound(s) {
    s.hiss(1300, 0.2, 0.04, 0.03, 2200, 0.06);
    s.hiss(1900, 0.22, 0.04, 0.58, 1000, 0.06);
    s.tone(700, 480, 0.05, 0.13, 0.84, "triangle");
    s.tone(1047, 1047, 0.1, 0.08, 1, "triangle");
    s.tone(1397, 1397, 0.32, 0.08, 1.12, "triangle");
  },
};
