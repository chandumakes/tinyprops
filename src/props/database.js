import { add, group, ball, cyl, paint, clamp, ease, squash, wobble } from "../engine.js";

export const database = {
  name: "database",
  title: "Database",
  use: "Data imported",
  action: "Stacks up layer by layer.",
  yaw: -0.3,
  length: 2.3,
  hold: 1.15,
  make(root) {
    const all = group(root),
      light = paint("#ffffff", 0.4),
      discs = ["#2f7bff", "#39a5ff", "#5fd0ff"].map((c, i) => {
        const g = group(all, 0, 0.3 + i * 0.58);
        add(g, cyl(0.8, 0.8, 0.52, 0.13), paint(c, 0.36));
        for (const x of [0.0, 0.22]) {
          const o = add(
            g,
            ball(0.055),
            light,
            Math.sin(x - 0.1) * 0.8,
            0.0,
            Math.cos(x - 0.1) * 0.8,
          );
          o.sz = 0.4;
        }
        return g;
      });
    return (t) => {
      const calm = 1 - ease(t, 1.6, 2.2);
      let q = 0;
      discs.forEach((g, i) => {
        const y = 0.3 + i * 0.58;
        if (!i) {
          g.y = y;
          return;
        }
        const a = 0.28 + i * 0.26,
          up = ease(t, 0, 0.24),
          k = clamp((t - a) / 0.22),
          hit = wobble(t, a + 0.22, 18, 7) * calm;
        g.y = y + (i === 1 ? 0.2 : 0.32) * up * (1 - k * k) - Math.max(0, hit) * 0.02;
        g.rz = up * (1 - k) * (i === 1 ? -0.1 : 0.13);
        q += Math.max(0, hit);
      });
      squash(all, -q * 0.07);
    };
  },
  sound(s) {
    s.tone(300, 460, 0.14, 0.05, 0.03, "triangle");
    s.tone(330, 210, 0.09, 0.17, 0.76, "triangle");
    s.tone(440, 280, 0.09, 0.17, 1.02, "triangle");
    s.tone(1175, 1175, 0.1, 0.06, 1.16);
    s.tone(1568, 1568, 0.3, 0.06, 1.26);
  },
};
