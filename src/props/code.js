import { add, group, box, paint, ease, toss, wobble } from "../engine.js";
import { figure } from "../parts.js";

export const code = {
  name: "code",
  title: "One-time code",
  use: "Code verified",
  action: "Fills in, then turns green.",
  yaw: -0.25,
  length: 2.6,
  hold: 1.45,
  make(root) {
    const all = group(root, 0, 0.74),
      blue = [0.04, 0.2, 0.95],
      green = [0.02, 0.48, 0.15],
      keys = ["2", "9", "0", "3"].map((n, i) => {
        const g = group(all, (i - 1.5) * 0.56),
          m = paint("#3a7bf5", 0.4);
        add(g, box(0.52, 0.92, 0.26, 0.12), paint("#fffdf8", 0.42));
        const f = figure(g, n, 0.1, m, 0, 0, 0.14, 0.68);
        return [g, m, f];
      });
    return (t) => {
      const calm = 1 - ease(t, 1.9, 2.55),
        done = ease(t, 1.22, 1.36) * (1 - ease(t, 2.2, 2.5));
      keys.forEach(([g, m, f], i) => {
        const a = 0.36 + i * 0.2,
          k = t < 0 ? 1 : t < a ? 1 - ease(t, i * 0.03, 0.16 + i * 0.03) : ease(t, a, a + 0.1),
          p = wobble(t, a + 0.02, 18, 8) * calm;
        f.show = k > 0.02;
        const s = 0.68 * Math.max(0.02, k) * (1 + Math.max(0, p) * 0.4);
        f.sx = f.sy = s;
        m.c = blue.map((v, j) => v + (green[j] - v) * done);
        g.y = -Math.max(0, p) * 0.09 + toss(t, 1.2 + i * 0.06, 1.5 + i * 0.06) * 0.26;
      });
    };
  },
  sound(s) {
    [0, 1, 2, 3].forEach((i) => {
      s.tone(620 + i * 70, 420, 0.045, 0.13, 0.36 + i * 0.2, "triangle");
      s.hiss(3200, 0.03, 0.05, 0.36 + i * 0.2, 2000, 0.002);
    });
    [784, 988, 1319].forEach((n, i) =>
      s.tone(n, n, i > 1 ? 0.38 : 0.1, 0.08, 1.24 + i * 0.09, "triangle"),
    );
  },
};
