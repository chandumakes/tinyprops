import { add, group, ball, paint, clamp, ease, wobble } from "../engine.js";
import { arc, pen, stroke } from "../parts.js";

export const wifi = {
  name: "wifi",
  title: "Wi-Fi",
  use: "Offline",
  action: "Looks for a signal and loses it.",
  yaw: -0.25,
  length: 2.9,
  hold: 2,
  make(root) {
    const all = group(root, 0, 0.34),
      off = [0.5, 0.56, 0.7],
      on = [0.03, 0.33, 0.98],
      red = paint("#ff4b59", 0.35),
      bits = [0, 0.4, 0.74, 1.08].map((r, i) => {
        const m = paint("#b9c3d6", 0.38);
        const o = i ? add(all, arc(r, 0.115, 0.115, 0.385), m) : add(all, ball(0.155), m, 0, 0.03);
        return [m, o];
      });
    const slash = pen(
      group(all, 0, 0, 0.2),
      stroke([
        [-0.72, 1.24],
        [0.72, -0.1],
      ]),
      0.095,
      red,
    );
    return (t) => {
      const gone = 1 - ease(t, 0, 0.22),
        back = ease(t, 1.6, 1.86);
      slash(t < 0 ? 1 : t < 1 ? gone : back);
      bits.forEach(([m, o], i) => {
        const k =
            t < 0
              ? 0
              : ease(t, 0.25 + i * 0.2, 0.37 + i * 0.2) *
                (1 - ease(t, 1.32 + (3 - i) * 0.07, 1.42 + (3 - i) * 0.07)),
          pop = Math.max(0, wobble(t, 0.25 + i * 0.2, 14, 7)) * (1 - ease(t, 1.2, 1.5));
        m.c = off.map((v, j) => v + (on[j] - v) * k);
        o.sx = o.sy = 1 + pop * 0.12;
      });
      const calm = 1 - ease(t, 2.4, 2.85);
      all.rz = wobble(t, 1.84, 15, 5) * 0.09 * calm;
      all.y = 0.34 - Math.max(0, wobble(t, 1.84, 11, 5)) * 0.06 * calm;
    };
  },
  sound(s) {
    [523, 659, 784, 988].forEach((n, i) => s.tone(n, n, 0.1, 0.07, 0.27 + i * 0.2, "triangle"));
    s.tone(620, 210, 0.3, 0.1, 1.34, "triangle", 0.02);
    s.hiss(2200, 0.16, 0.05, 1.62, 900, 0.02);
    s.tone(170, 110, 0.12, 0.13, 1.85, "triangle");
  },
};
