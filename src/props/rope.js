import { add, group, ball, lathe, mesh, metal, paint, ease, wobble } from "../engine.js";
import { taper } from "../parts.js";

export const rope = {
  name: "rope",
  title: "Velvet rope",
  use: "On the waitlist",
  action: "The rope swings.",
  yaw: -0.3,
  length: 2.8,
  hold: 1.1,
  make(root) {
    const all = group(root),
      gold = metal("#ffc23f", 0.28, 0.45),
      red = paint("#ff4664", 0.55),
      posts = [-1, 1].map((g) => {
        const p = group(all, g * 0.82);
        add(
          p,
          lathe([
            [0, 0],
            [0.34, 0, 0.05],
            [0.3, 0.1, 0.05],
            [0.085, 0.17, 0.05],
            [0.075, 1.36, 0.02],
            [0.16, 1.4, 0.03],
            [0.16, 1.5, 0.03],
            [0, 1.5],
          ]),
          gold,
        );
        add(p, ball(0.155), gold, 0, 1.62);
        return p;
      });
    const swing = group(all, 0, 1.4),
      line = Array.from({ length: 41 }, (_, i) => {
        const x = (i / 40) * 2 - 1;
        return [x * 0.72, (x * x - 1) * 0.62, 0.115];
      });
    add(swing, taper(line, 22), red);
    for (const g of [-1, 1]) {
      add(swing, ball(0.135), gold, g * 0.72, 0);
    }
    return (t) => {
      const push = ease(t, 0, 0.22) * (1 - ease(t, 0.22, 0.34)),
        calm = 1 - ease(t, 1.8, 2.7),
        k = push * 0.55 + wobble(t, 0.24, 7.5, 1.35) * 0.62 * calm;
      swing.rx = -k;
      swing.sy = 1 - Math.abs(k) * 0.04;
      posts.forEach((p, i) => (p.rz = wobble(t, 0.24, 9, 3) * 0.035 * (i ? 1 : -1) * calm));
    };
  },
  sound(s) {
    s.hiss(500, 0.4, 0.05, 0.08, 900, 0.12);
    s.hiss(420, 0.4, 0.04, 0.62, 700, 0.14);
    s.tone(1250, 1240, 0.3, 0.05, 0.26, "triangle");
    s.tone(1880, 1870, 0.22, 0.03, 0.28);
    s.hiss(380, 0.36, 0.025, 1.1, 560, 0.14);
  },
};
