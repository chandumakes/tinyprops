import { add, group, box, paint, ease, spring, wobble } from "../engine.js";
import { figure, puff, star } from "../parts.js";

export const podium = {
  name: "podium",
  title: "Podium",
  use: "Leaderboard",
  action: "Third, second, first.",
  yaw: -0.25,
  length: 2.7,
  hold: 1.35,
  make(root) {
    const all = group(root),
      white = paint("#fffdf6", 0.42),
      steps = [
        [0, 1.24, "#ffc22b", "1"],
        [-0.69, 0.9, "#5fb4ff", "2"],
        [0.69, 0.64, "#ff8f63", "3"],
      ].map(([x, h, c, n]) => {
        const g = group(all, x);
        add(g, box(0.68, h, 0.78, 0.09), paint(c, 0.38), 0, h / 2);
        const f = figure(g, n, 0.1, white, 0, h - 0.32, 0.39, 0.5);
        return [g, f];
      }),
      top = group(all, 0, 1.62);
    add(top, puff(star(0.36, 0.55, 0.18), 0.2), paint("#ffd84a", 0.32));
    return (t) => {
      const calm = 1 - ease(t, 1.9, 2.6),
        when = [0.82, 0.6, 0.38];
      steps.forEach(([g], i) => {
        const a = when[i],
          k =
            t < 0
              ? 1
              : t < a
                ? 1 - ease(t, 0, 0.26) * 0.82
                : 0.18 + 0.82 * (1 + (spring(t, a, 15, 6.5) - 1) * calm);
        g.sy = k;
      });
      const base = 1.24 * steps[0][0].sy,
        on = t < 0 ? 1 : t < 0.9 ? 1 - ease(t, 0, 0.16) : 1 + (spring(t, 1.04, 14, 5.5) - 1) * calm;
      top.show = on > 0.02;
      top.sx = top.sy = Math.max(0.02, on);
      top.y = base + 0.38 + Math.max(0, wobble(t, 1.04, 9, 3.6)) * 0.16 * calm;
      top.ry = ease(t, 1.04, 1.8) * Math.PI * 2;
    };
  },
  sound(s) {
    s.tone(420, 200, 0.24, 0.05, 0.02, "sine", 0.02);
    [392, 523, 784].forEach((n, i) => {
      s.tone(n * 0.5, n, 0.08, 0.11, 0.39 + i * 0.22, "triangle");
      s.tone(n, n, 0.14, 0.07, 0.47 + i * 0.22, "triangle");
    });
    [1047, 1319, 1568].forEach((n, i) => s.tone(n, n, i > 1 ? 0.45 : 0.1, 0.06, 1.08 + i * 0.08));
  },
};
