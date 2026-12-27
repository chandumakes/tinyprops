import { add, group, box, paint, ease, spring, wobble } from "../engine.js";

export const chart = {
  name: "chart",
  title: "Bar chart",
  use: "Report ready",
  action: "The bars grow one by one.",
  yaw: -0.35,
  length: 2.4,
  hold: 1.2,
  make(root) {
    const all = group(root),
      white = paint("#fffaf2", 0.45);
    add(all, box(2.06, 0.16, 0.74, 0.07), white, 0, 0.08);
    const bars = [
      ["#ffc62f", 0.55],
      ["#ff7d5c", 0.88],
      ["#a56bff", 1.22],
      ["#2f8bff", 1.72],
    ].map(([c, h], i) => {
      const g = group(all, -0.72 + i * 0.48, 0.15),
        o = add(g, box(0.37, h, 0.46, 0.09), paint(c, 0.36), 0, h / 2);
      return [g, o, h];
    });
    return (t) => {
      const calm = 1 - ease(t, 1.7, 2.35);
      bars.forEach(([g, , h], i) => {
        const down = ease(t, i * 0.03, 0.26 + i * 0.03),
          a = 0.42 + i * 0.14,
          up = spring(t, a, 15, 6.5),
          k = t < 0 ? 1 : t < a ? 1 - down : 1 + (up - 1) * calm;
        g.sy = Math.max(0.02, k);
        g.sx = g.sz = 1 - Math.max(-0.1, Math.min(0.1, k - 1)) * 0.5 * (t < a ? 0 : 1);
      });
      all.sy = 1 - Math.max(0, wobble(t, 0.2, 15, 7)) * 0.04;
    };
  },
  sound(s) {
    s.tone(600, 240, 0.24, 0.05, 0.02, "sine", 0.02);
    [523, 659, 784, 1047].forEach((n, i) => {
      s.tone(n * 0.5, n, 0.08, 0.1, 0.43 + i * 0.14, "triangle");
      s.tone(n, n, i > 2 ? 0.36 : 0.1, 0.05, 0.5 + i * 0.14);
    });
  },
};
